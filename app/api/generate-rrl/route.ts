import { NextRequest, NextResponse } from "next/server";
import { generateRRL } from "@/lib/openai";
import {
  generateAPA,
  generateIEEE,
  generateMLA,
  generateBibTeX,
} from "@/lib/citations";
import { supabase } from "@/lib/supabase";
import { Paper, Citation } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { papers, query } = body as { papers: Paper[]; query: string };

    if (!papers || !Array.isArray(papers) || papers.length === 0) {
      return NextResponse.json(
        { error: "At least one paper is required" },
        { status: 400 }
      );
    }

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 }
      );
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        {
          error:
            "Groq API key is not configured. Please add GROQ_API_KEY to your .env.local file.",
        },
        { status: 503 }
      );
    }

    // Generate RRL text using OpenAI
    const generatedText = await generateRRL(papers, query.trim());

    // Generate citations for each paper
    const citations: Citation[] = papers.map((paper, index) => ({
      paper,
      apa: generateAPA(paper),
      ieee: generateIEEE(paper, index + 1),
      mla: generateMLA(paper),
      bibtex: generateBibTeX(paper),
    }));

    // Save to Supabase (non-blocking)
    if (supabase) {
      supabase
        .from("rrl_generations")
        .insert({
          query: query.trim(),
          generated_text: generatedText,
          citations: citations as unknown,
        })
        .then(({ error }) => {
          if (error) {
            console.error("Failed to save RRL generation:", error.message);
          }
        });
    }

    return NextResponse.json({
      generatedText,
      citations,
      query: query.trim(),
    });
  } catch (error) {
    console.error("Generate RRL API error:", error);

    // Always surface the real error so the user can diagnose the root cause
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate RRL. Please try again.";

    const status = message.includes("rate limit")
      ? 429
      : message.includes("API key") || message.includes("Incorrect API key") || message.includes("401")
      ? 503
      : 500;

    return NextResponse.json({ error: message }, { status });
  }
}
