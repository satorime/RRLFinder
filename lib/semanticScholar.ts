import { Paper, Author } from "@/types";
import { rateLimitedFetch } from "@/lib/requestQueue";
import { searchCache, CachedSearchResult, TTLCache } from "@/lib/cache";

const BASE_URL = "https://api.semanticscholar.org/graph/v1";

interface SemanticScholarAuthor {
  authorId: string | null;
  name: string;
}

interface SemanticScholarPaper {
  paperId: string;
  title: string;
  authors: SemanticScholarAuthor[];
  year: number | null;
  abstract: string | null;
  citationCount: number;
  externalIds: Record<string, string> | null;
  url: string | null;
}

interface SemanticScholarResponse {
  data: SemanticScholarPaper[];
  total: number;
  offset: number;
  next: number;
}

function mapPaper(raw: SemanticScholarPaper): Paper {
  const authors: Author[] = (raw.authors || []).map((a) => ({
    name: a.name,
    authorId: a.authorId || undefined,
  }));

  let url = raw.url || "";
  if (!url && raw.externalIds) {
    if (raw.externalIds.DOI) {
      url = `https://doi.org/${raw.externalIds.DOI}`;
    } else if (raw.externalIds.ArXiv) {
      url = `https://arxiv.org/abs/${raw.externalIds.ArXiv}`;
    }
  }
  if (!url) {
    url = `https://www.semanticscholar.org/paper/${raw.paperId}`;
  }

  return {
    id: raw.paperId,
    title: raw.title || "Untitled",
    authors,
    year: raw.year,
    abstract: raw.abstract,
    citationCount: raw.citationCount || 0,
    url,
  };
}

/**
 * Search Semantic Scholar for papers matching `query`.
 *
 * Results are served from the in-memory cache when available, so repeated
 * searches for the same query do not consume API quota. Cache miss triggers a
 * single rate-limited HTTP request; on 429 the request queue retries
 * automatically with exponential back-off.
 */
export async function searchPapers(
  query: string,
  limit: number = 20
): Promise<CachedSearchResult> {
  const cacheKey = TTLCache.normaliseKey(`${query}::${limit}`);

  // 1. Cache hit — return immediately, no API call
  const cached = searchCache.get(cacheKey);
  if (cached) {
    console.log(`[semanticScholar] Cache hit for "${query}"`);
    return cached;
  }

  // 2. Cache miss — fetch from API via rate-limited queue
  console.log(`[semanticScholar] Cache miss — fetching "${query}" from API`);

  const apiKey = process.env.SEMANTIC_SCHOLAR_API_KEY;
  const fields = "title,authors,year,abstract,citationCount,externalIds,url";
  const url =
    `${BASE_URL}/paper/search` +
    `?query=${encodeURIComponent(query)}` +
    `&fields=${fields}` +
    `&limit=${limit}`;

  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (apiKey) headers["x-api-key"] = apiKey;

  const data = await rateLimitedFetch<SemanticScholarResponse>(url, {
    headers,
  });

  const papers = (data.data || []).map(mapPaper);
  const result: CachedSearchResult = {
    papers,
    total: data.total || papers.length,
  };

  // 3. Store in cache for future requests
  searchCache.set(cacheKey, result);

  return result;
}
