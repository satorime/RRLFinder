import { Paper } from "@/types";

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Exponential decay recency score.
 * Papers from the current year score ~1.0; score halves roughly every 4 years.
 *   decay = ln(2) / 4 ≈ 0.173
 * Examples (relative to 2026):
 *   2026 → 1.00 | 2024 → 0.71 | 2022 → 0.50 | 2018 → 0.25 | 2015 → 0.14
 */
const RECENCY_DECAY = Math.LN2 / 4;

function countKeywordMatches(text: string, keywords: string[]): number {
  if (!text) return 0;
  const lowerText = text.toLowerCase();
  return keywords.reduce((count, keyword) => {
    const regex = new RegExp(
      keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "g"
    );
    const matches = lowerText.match(regex);
    return count + (matches ? matches.length : 0);
  }, 0);
}

function computeKeywordScore(paper: Paper, keywords: string[]): number {
  if (keywords.length === 0) return 0;
  const titleMatches = countKeywordMatches(paper.title, keywords) * 2;
  const abstractMatches = countKeywordMatches(paper.abstract || "", keywords);
  return Math.min((titleMatches + abstractMatches) / (keywords.length * 12), 1);
}

function computeCitationScore(paper: Paper, maxCitations: number): number {
  if (maxCitations === 0) return 0;
  return Math.log(paper.citationCount + 1) / Math.log(maxCitations + 1);
}

function computeRecencyScore(paper: Paper): number {
  if (!paper.year) return 0;
  const age = Math.max(0, CURRENT_YEAR - paper.year);
  return Math.exp(-RECENCY_DECAY * age); // 1.0 for current year, decays exponentially
}

/**
 * Rank papers by a weighted combination of:
 *   - keyword relevance (40%) — matches in title/abstract
 *   - recency          (40%) — exponential decay favouring last 3–4 years
 *   - citation count   (20%) — log-normalised impact signal
 *
 * Recency weight is intentionally high so results reflect current-year research.
 */
export function rankPapers(
  papers: Paper[],
  query: string,
  topN: number = 10
): Paper[] {
  if (!papers || papers.length === 0) return [];

  const keywords = query
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const maxCitations = Math.max(
    ...papers.map((p) => p.citationCount || 0),
    0
  );

  const scored = papers.map((paper) => {
    const keywordScore = computeKeywordScore(paper, keywords);
    const citationScore = computeCitationScore(paper, maxCitations);
    const recencyScore = computeRecencyScore(paper);

    const relevanceScore =
      keywordScore * 0.4 +
      recencyScore  * 0.4 +
      citationScore * 0.2;

    return {
      ...paper,
      relevanceScore: Math.round(relevanceScore * 100) / 100,
    };
  });

  return scored
    .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))
    .slice(0, topN);
}
