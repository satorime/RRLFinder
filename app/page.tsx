"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Sparkles,
  FileText,
  History,
  ArrowRight,
  BookOpen,
  Zap,
  Download,
} from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SearchHistoryItem } from "@/types";

const EXAMPLE_QUERIES = [
  "machine learning in healthcare",
  "climate change mitigation strategies",
  "natural language processing transformers",
  "renewable energy storage systems",
  "deep learning computer vision",
];

function FeatureCard({
  icon: Icon,
  title,
  description,
  color,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <div className="relative rounded-xl border border-border bg-card p-6 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 group">
      <div
        className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${color} mb-4`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}

export default function HomePage() {
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  useEffect(() => {
    fetch("/api/history")
      .then((res) => res.json())
      .then((data) => {
        setHistory(data.history || []);
      })
      .catch(console.error)
      .finally(() => setIsLoadingHistory(false));
  }, []);

  return (
    <div className="gradient-hero min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="container mx-auto px-4 max-w-5xl pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI-Powered Research Assistant</span>
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6 leading-tight">
          Find & Synthesize
          <br />
          <span className="text-gradient">Research Literature</span>
          <br />
          in Seconds
        </h1>

        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Search millions of academic papers via OpenAlex, automatically
          ranked by relevance. Then let AI generate a complete Review of Related
          Literature (RRL) with proper citations.
        </p>

        <div className="max-w-2xl mx-auto mb-6">
          <SearchBar
            size="large"
            placeholder="Enter your research topic or keywords..."
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
          <span>Try:</span>
          {EXAMPLE_QUERIES.map((q) => (
            <Link
              key={q}
              href={`/results?query=${encodeURIComponent(q)}`}
              className="rounded-full border border-border px-3 py-1 hover:border-primary/50 hover:text-primary transition-colors duration-150"
            >
              {q}
            </Link>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 max-w-5xl pb-16">
        <h2 className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-8">
          How it works
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <FeatureCard
            icon={Search}
            title="1. Search Papers"
            description="Enter your research topic and instantly search millions of academic papers from OpenAlex's database."
            color="bg-blue-500/20 text-blue-400"
          />
          <FeatureCard
            icon={Zap}
            title="2. Rank & Select"
            description="Papers are automatically ranked by relevance using keyword matching, citation count, and recency. Select the most relevant ones."
            color="bg-amber-500/20 text-amber-400"
          />
          <FeatureCard
            icon={FileText}
            title="3. Generate RRL"
            description="AI synthesizes the selected papers into a coherent Review of Related Literature with proper in-text citations."
            color="bg-emerald-500/20 text-emerald-400"
          />
        </div>
      </section>

      {/* Additional Features */}
      <section className="container mx-auto px-4 max-w-5xl pb-16">
        <div className="rounded-2xl border border-border bg-card p-8">
          <h2 className="text-xl font-semibold mb-6 text-center">
            Everything you need for your research
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: BookOpen,
                label: "10M+ Papers",
                desc: "From OpenAlex",
              },
              {
                icon: Sparkles,
                label: "AI-Generated",
                desc: "Academic RRL writing",
              },
              {
                icon: FileText,
                label: "Multi-Format",
                desc: "APA, IEEE, MLA, BibTeX",
              },
              {
                icon: Download,
                label: "Export Ready",
                desc: "Markdown & .docx",
              },
            ].map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="flex items-start gap-3 p-4 rounded-lg bg-background/50 border border-border/50"
              >
                <div className="h-8 w-8 rounded-md bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Search History */}
      {!isLoadingHistory && history.length > 0 && (
        <section className="container mx-auto px-4 max-w-5xl pb-20">
          <div className="flex items-center gap-2 mb-4">
            <History className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Recent Searches
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((item) => (
              <Link key={item.id} href={`/results?query=${encodeURIComponent(item.query)}`}>
                <Badge
                  variant="secondary"
                  className="cursor-pointer hover:bg-accent transition-colors px-3 py-1 text-sm"
                >
                  <Search className="h-3 w-3 mr-1.5 opacity-60" />
                  {item.query}
                  <ArrowRight className="h-3 w-3 ml-1.5 opacity-60" />
                </Badge>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
