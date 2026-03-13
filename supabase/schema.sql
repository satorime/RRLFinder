-- ============================================================
-- RRL Finder Database Schema
-- Run this in your Supabase SQL editor to set up the database
-- ============================================================

-- Search history table
CREATE TABLE IF NOT EXISTS search_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  query TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Papers table (cache searched papers)
CREATE TABLE IF NOT EXISTS papers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  authors JSONB DEFAULT '[]'::jsonb,
  year INTEGER,
  abstract TEXT,
  citation_count INTEGER DEFAULT 0,
  source_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RRL generations table
CREATE TABLE IF NOT EXISTS rrl_generations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  query TEXT NOT NULL,
  generated_text TEXT NOT NULL,
  citations JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_search_history_created_at
  ON search_history(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_search_history_query
  ON search_history(query);

CREATE INDEX IF NOT EXISTS idx_rrl_generations_created_at
  ON rrl_generations(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_rrl_generations_query
  ON rrl_generations(query);

CREATE INDEX IF NOT EXISTS idx_papers_created_at
  ON papers(created_at DESC);

-- Enable Row Level Security (RLS) - optional, for multi-user apps
-- ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE papers ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE rrl_generations ENABLE ROW LEVEL SECURITY;

-- Allow anonymous access (for single-user/demo use)
-- If you want to restrict access, configure RLS policies instead
