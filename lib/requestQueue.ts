/**
 * Rate-limit-compliant request queue for the Semantic Scholar API.
 *
 * Semantic Scholar's public tier allows 1 request per second (1 RPS).
 * Authenticated tier (API key) allows 10 RPS, but we default to the safe
 * 1 RPS limit unless a key is present.
 *
 * Strategy
 * --------
 * • Track `lastRequestAt` timestamp (module-level singleton).
 * • Before each outgoing request, wait until `lastRequestAt + minInterval`
 *   has elapsed.
 * • On HTTP 429 (Too Many Requests) retry with exponential back-off (up to
 *   MAX_RETRIES attempts).
 *
 * Note: In a multi-instance serverless deployment each instance has its own
 * `lastRequestAt`, so instances don't coordinate. For high-traffic production
 * use replace this with a Redis-backed distributed rate limiter. For the
 * typical load of an RRL tool this module-level approach is sufficient.
 */

const UNAUTHENTICATED_INTERVAL_MS = 1_100; // slightly over 1 s for safety
const AUTHENTICATED_INTERVAL_MS = 110;     // ~10 RPS with buffer
const MAX_RETRIES = 3;
const BASE_BACKOFF_MS = 2_000;

let lastRequestAt = 0;

function getMinInterval(): number {
  return process.env.SEMANTIC_SCHOLAR_API_KEY
    ? AUTHENTICATED_INTERVAL_MS
    : UNAUTHENTICATED_INTERVAL_MS;
}

/** Sleep for `ms` milliseconds. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Throttle: wait until the minimum interval since the last request has passed,
 * then stamp the new request time.
 */
async function throttle(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastRequestAt;
  const interval = getMinInterval();

  if (elapsed < interval) {
    await sleep(interval - elapsed);
  }

  lastRequestAt = Date.now();
}

/**
 * Perform a rate-limited fetch to the Semantic Scholar API.
 * Retries automatically on 429 responses with exponential back-off.
 *
 * @param url      Full URL to fetch
 * @param init     Standard RequestInit options
 * @returns        Parsed JSON of type T
 */
export async function rateLimitedFetch<T>(
  url: string,
  init?: RequestInit
): Promise<T> {
  let attempt = 0;

  while (attempt <= MAX_RETRIES) {
    await throttle();

    const response = await fetch(url, init);

    if (response.status === 429) {
      attempt++;
      if (attempt > MAX_RETRIES) {
        throw new Error(
          `Semantic Scholar rate limit exceeded after ${MAX_RETRIES} retries. ` +
            "Please wait a moment and try again."
        );
      }

      // Honour Retry-After header when present
      const retryAfter = response.headers.get("Retry-After");
      const backoffMs = retryAfter
        ? parseInt(retryAfter, 10) * 1_000
        : BASE_BACKOFF_MS * Math.pow(2, attempt - 1);

      console.warn(
        `[requestQueue] 429 received. Retrying in ${backoffMs}ms (attempt ${attempt}/${MAX_RETRIES})`
      );
      await sleep(backoffMs);
      continue;
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Semantic Scholar API error: ${response.status} - ${errorText}`
      );
    }

    return (await response.json()) as T;
  }

  // Should never reach here
  throw new Error("Unexpected exit from retry loop");
}
