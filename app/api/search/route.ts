import { NextRequest, NextResponse } from "next/server";
import { searchPapers } from "@/lib/openAlex";
import { rankPapers } from "@/lib/rankPapers";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, limit = 20 } = body;

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return NextResponse.json(
        { error: "Query is required and must be a non-empty string" },
        { status: 400 }
      );
    }

    const trimmedQuery = query.trim();

    // Search Semantic Scholar
    const { papers, total } = await searchPapers(trimmedQuery, limit);

    if (papers.length === 0) {
      return NextResponse.json({
        papers: [],
        query: trimmedQuery,
        total: 0,
      });
    }

    // Rank papers by relevance
    const rankedPapers = rankPapers(papers, trimmedQuery, 10);

    // Save search history to Supabase (non-blocking)
    if (supabase) {
      supabase
        .from("search_history")
        .insert({ query: trimmedQuery })
        .then(({ error }) => {
          if (error) {
            console.error("Failed to save search history:", error.message);
          }
        });
    }

    return NextResponse.json({
      papers: rankedPapers,
      query: trimmedQuery,
      total,
    });
  } catch (error) {
    console.error("Search API error:", error);

    if (error instanceof Error) {
      if (error.message.includes("Semantic Scholar")) {
        return NextResponse.json(
          { error: "Failed to fetch papers from Semantic Scholar. Please try again." },
          { status: 502 }
        );
      }
    }

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
