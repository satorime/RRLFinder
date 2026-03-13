# RRL Finder

An AI-powered web application that helps students and researchers quickly find academic papers and generate a structured **Review of Related Literature (RRL)**.

---

## What It Does

1. **Search** — Enter a research title or keywords. The app queries [OpenAlex](https://openalex.org) and retrieves relevant academic papers from the last 3 years.
2. **Rank** — Papers are scored by keyword relevance, recency, and citation count and the top 10 are returned.
3. **Generate** — Select papers and click "Generate RRL." [Groq](https://groq.com) (Llama 3.3 70B) synthesizes the abstracts into a coherent, properly cited literature review.
4. **Export** — Copy the RRL to clipboard, download as Markdown, or export as `.docx`.
5. **Chat** — A floating research assistant is available on every page to help with search tips, citation formats, and research methodology.

---

## Tech Stack

| Layer         | Technology                           |
| ------------- | ------------------------------------ |
| Framework     | Next.js 14 (App Router, TypeScript)  |
| Styling       | TailwindCSS + Shadcn UI              |
| Database      | Supabase (PostgreSQL)                |
| Paper Search  | OpenAlex API (free, no key required) |
| AI Generation | Groq API — Llama 3.3 70B (free tier) |
| Deployment    | Vercel                               |

---

## Features

- Paper search with recency-weighted ranking (last 3 years prioritized)
- AI-generated RRL with in-text APA citations
- Citation export in APA, IEEE, MLA, and BibTeX formats
- Export RRL as Markdown or `.docx`
- In-memory TTL cache + in-flight request deduplication (no duplicate API calls)
- Rate-limit-compliant request queue (1 RPS compliance)
- Floating AI chat assistant powered by Groq
- Search history stored in Supabase
- Daily keep-alive cron job to prevent Supabase free-tier pausing
- Dark mode support

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18+
- A [Supabase](https://supabase.com) account (free)
- A [Groq](https://console.groq.com) account (free)

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Get free key at: https://console.groq.com/keys
GROQ_API_KEY=gsk_...

# Optional — add your email for OpenAlex polite pool (better reliability)
OPENALEX_MAILTO=you@email.com
```

### 3. Set up the database

1. Go to your [Supabase dashboard](https://supabase.com/dashboard)
2. Open your project → **SQL Editor**
3. Paste and run the contents of [`supabase/schema.sql`](supabase/schema.sql)

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment (Vercel)

1. Push your code to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add the environment variables from `.env.local` in the Vercel dashboard under **Settings → Environment Variables**
4. Deploy

The `vercel.json` cron job (`/api/keepalive`) will automatically run daily to keep Supabase active.

---

## Built by

**Brix Bitayo** · © 2026 · All rights reserved
