import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/**
 * Keep-alive endpoint.
 * Called daily by Vercel Cron to prevent Supabase free-tier from pausing
 * due to inactivity (pauses after ~1 week with no queries).
 */
export async function GET() {
  const results: Record<string, string> = {};

  // Ping Supabase with a lightweight query
  if (supabase) {
    try {
      const { error } = await supabase
        .from("search_history")
        .select("id")
        .limit(1);

      results.supabase = error ? `error: ${error.message}` : "ok";
    } catch (err) {
      results.supabase = `unreachable: ${err instanceof Error ? err.message : "unknown"}`;
    }
  } else {
    results.supabase = "not configured";
  }

  results.timestamp = new Date().toISOString();

  return NextResponse.json(results);
}
