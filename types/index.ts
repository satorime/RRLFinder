export interface Author {
  name: string;
  authorId?: string;
}

export interface Paper {
  id: string;
  title: string;
  authors: Author[];
  year: number | null;
  abstract: string | null;
  citationCount: number;
  url: string;
  relevanceScore?: number;
}

export interface SearchResult {
  papers: Paper[];
  query: string;
  total: number;
}

export interface Citation {
  paper: Paper;
  apa: string;
  ieee: string;
  mla: string;
  bibtex: string;
}

export interface RRLGeneration {
  id?: string;
  query: string;
  generatedText: string;
  citations: Citation[];
  createdAt?: string;
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  created_at: string;
}
