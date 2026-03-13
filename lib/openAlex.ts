/**
 * OpenAlex API integration.
 *
 * OpenAlex is free, requires no API key, and allows 10 RPS when a contact
 * email is provided via the `mailto` parameter ("polite pool").
 * Without an email it falls into the "common pool" with the same 10 RPS
 * limit but lower priority.
 *
 * Docs: https://docs.openalex.org/api-entities/works/search-works
 */

import { Paper, Author } from "@/types";
import { searchCache, CachedSearchResult, TTLCache } from "@/lib/cache";

const BASE_URL = "https://api.openalex.org";

// ─── OpenAlex response types ─────────────────────────────────────────────────

interface OAAuthor {
  author: {
    id: string;
    display_name: string;
  };
}

interface OAWork {
  id: string;
  title: string | null;
  authorships: OAAuthor[];
  publication_year: number | null;
  abstract_inverted_index: Record<string, number[]> | null;
  cited_by_count: number;
  doi: string | null;
  primary_location: {
    landing_page_url: string | null;
  } | null;
}

interface OAResponse {
  results: OAWork[];
  meta: {
    count: number;
    per_page: number;
    page: number;
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * OpenAlex stores abstracts as an inverted index: { word: [position, ...] }.
 * Reconstruct the original sentence by placing each word at its positions.
 */
function reconstructAbstract(
  invertedIndex: Record<string, number[]> | null
): string | null {
  if (!invertedIndex) return null;

  const words: string[] = [];
  for (const word of Object.keys(invertedIndex)) {
    for (const pos of invertedIndex[word]) {
      words[pos] = word;
    }
  }

  return words.filter(Boolean).join(" ") || null;
}

function mapWork(work: OAWork): Paper {
  const authors: Author[] = (work.authorships || []).map((a) => ({
    name: a.author?.display_name ?? "Unknown",
    authorId: a.author?.id,
  }));

  // Prefer DOI link, then landing page, then OpenAlex canonical URL
  const url =
    work.doi ??
    work.primary_location?.landing_page_url ??
    work.id; // e.g. https://openalex.org/W1234

  return {
    id: work.id.replace("https://openalex.org/", ""),
    title: work.title || "Untitled",
    authors,
    year: work.publication_year,
    abstract: reconstructAbstract(work.abstract_inverted_index),
    citationCount: work.cited_by_count ?? 0,
    url,
  };
}

// ─── Rate limiter (10 RPS) ───────────────────────────────────────────────────

const INTERVAL_MS = 110; // ~10 RPS with small safety buffer
let lastRequestAt = 0;

async function throttle(): Promise<void> {
  const elapsed = Date.now() - lastRequestAt;
  if (elapsed < INTERVAL_MS) {
    await new Promise((r) => setTimeout(r, INTERVAL_MS - elapsed));
  }
  lastRequestAt = Date.now();
}

async function openAlexFetch<T>(url: string): Promise<T> {
  const MAX_RETRIES = 3;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    await throttle();

    const response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
    });

    if (response.status === 429) {
      if (attempt === MAX_RETRIES) {
        throw new Error("OpenAlex rate limit exceeded. Please try again.");
      }
      const backoff = 2_000 * Math.pow(2, attempt);
      console.warn(`[openAlex] 429 — retrying in ${backoff}ms`);
      await new Promise((r) => setTimeout(r, backoff));
      continue;
    }

    if (!response.ok) {
      throw new Error(
        `OpenAlex API error: ${response.status} — ${await response.text()}`
      );
    }

    return (await response.json()) as T;
  }

  throw new Error("Unexpected exit from retry loop");
}

// ─── Public API ───────────────────────────────────────────────────────────────

const FIELDS = [
  "id",
  "title",
  "authorships",
  "publication_year",
  "abstract_inverted_index",
  "cited_by_count",
  "doi",
  "primary_location",
].join(",");

/**
 * In-flight deduplication: if the same query is already being fetched,
 * subsequent callers share the same Promise instead of firing extra requests.
 */
const inFlight = new Map<string, Promise<CachedSearchResult>>();

/**
 * Search OpenAlex for papers matching `query`.
 * - Returns from cache instantly on a hit (no API call).
 * - Deduplicates concurrent requests for the same key (only 1 API call fires).
 * - Caches the result for 1 hour on completion.
 */
export async function searchPapers(
  query: string,
  limit: number = 20
): Promise<CachedSearchResult> {
  const cacheKey = TTLCache.normaliseKey(`openalex::${query}::${limit}`);

  // 1. Cache hit
  const cached = searchCache.get(cacheKey);
  if (cached) {
    console.log(`[openAlex] Cache hit for "${query}"`);
    return cached;
  }

  // 2. In-flight deduplication — reuse the pending promise if one exists
  const pending = inFlight.get(cacheKey);
  if (pending) {
    console.log(`[openAlex] In-flight hit for "${query}" — awaiting existing request`);
    return pending;
  }

  console.log(`[openAlex] Fetching "${query}" from OpenAlex API`);

  // Append contact email to join the "polite pool" for better rate limits
  const mailto = process.env.OPENALEX_MAILTO
    ? `&mailto=${encodeURIComponent(process.env.OPENALEX_MAILTO)}`
    : "";

  // Only fetch papers from the last 3 years so results are current-year relevant
  const fromYear = new Date().getFullYear() - 3;

  const url =
    `${BASE_URL}/works` +
    `?search=${encodeURIComponent(query)}` +
    `&select=${FIELDS}` +
    `&per-page=${limit}` +
    `&filter=from_publication_date:${fromYear}-01-01` +
    `&sort=publication_year:desc,cited_by_count:desc` +
    mailto;

  // 3. Register in-flight promise so concurrent callers can share it
  const fetchPromise = openAlexFetch<OAResponse>(url)
    .then((data) => {
      const papers = (data.results || []).map(mapWork);
      const result: CachedSearchResult = {
        papers,
        total: data.meta?.count ?? papers.length,
      };
      searchCache.set(cacheKey, result);
      return result;
    })
    .finally(() => {
      inFlight.delete(cacheKey);
    });

  inFlight.set(cacheKey, fetchPromise);
  return fetchPromise;
}
