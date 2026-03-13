import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase environment variables are not set. History features will be disabled."
  );
}

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export type Database = {
  public: {
    Tables: {
      search_history: {
        Row: {
          id: string;
          query: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          query: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          query?: string;
          created_at?: string;
        };
      };
      papers: {
        Row: {
          id: string;
          title: string;
          authors: unknown;
          year: number | null;
          abstract: string | null;
          citation_count: number;
          source_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          title: string;
          authors?: unknown;
          year?: number | null;
          abstract?: string | null;
          citation_count?: number;
          source_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          authors?: unknown;
          year?: number | null;
          abstract?: string | null;
          citation_count?: number;
          source_url?: string | null;
          created_at?: string;
        };
      };
      rrl_generations: {
        Row: {
          id: string;
          query: string;
          generated_text: string;
          citations: unknown;
          created_at: string;
        };
        Insert: {
          id?: string;
          query: string;
          generated_text: string;
          citations?: unknown;
          created_at?: string;
        };
        Update: {
          id?: string;
          query?: string;
          generated_text?: string;
          citations?: unknown;
          created_at?: string;
        };
      };
    };
  };
};
