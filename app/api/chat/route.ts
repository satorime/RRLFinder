import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = (await request.json()) as { messages: Message[] };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "Groq API key is not configured." },
        { status: 503 }
      );
    }

    const client = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const completion = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `You are an expert research assistant for RRL Finder, a tool that helps students and researchers find academic papers and generate Reviews of Related Literature (RRL).

You help users with:
- Suggesting better search keywords for their research topic
- Explaining what RRL (Review of Related Literature) is and how to write one
- Advising on how to select and evaluate academic papers
- Clarifying citation formats (APA, IEEE, MLA)
- Answering questions about academic research methodology
- Helping interpret or improve generated RRL text

Be concise, friendly, and academic. If asked about something unrelated to research or this tool, politely redirect the conversation back to research assistance.`,
        },
        ...messages,
      ],
      temperature: 0.6,
      max_tokens: 600,
    });

    const reply = completion.choices[0]?.message?.content;
    if (!reply) {
      return NextResponse.json({ error: "No response generated." }, { status: 500 });
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error);
    const message = error instanceof Error ? error.message : "Chat failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
