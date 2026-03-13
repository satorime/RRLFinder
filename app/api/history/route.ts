import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    if (!supabase) {
      return NextResponse.json({ history: [] });
    }

    const { data, error } = await supabase
      .from("search_history")
      .select("id, query, created_at")
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) {
      console.error("Failed to fetch search history:", error.message);
      return NextResponse.json({ history: [] });
    }

    return NextResponse.json({ history: data || [] });
  } catch (error) {
    console.error("History API error:", error);
    return NextResponse.json({ history: [] });
  }
}
