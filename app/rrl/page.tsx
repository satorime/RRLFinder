"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Loader2,
  BookOpen,
  RefreshCw,
} from "lucide-react";
import { Paper, Citation } from "@/types";
import { RRLEditor } from "@/components/RRLEditor";
import { CitationList } from "@/components/CitationList";
import { ExportButtons } from "@/components/ExportButtons";
import { PaperCard } from "@/components/PaperCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

function RRLSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
        <Loader2 className="h-5 w-5 text-primary animate-spin flex-shrink-0" />
        <div>
          <p className="font-medium text-sm">Generating your RRL...</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            AI is synthesizing the selected papers into a coherent literature review.
          </p>
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
        <div className="space-y-3 pt-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full last:w-4/5" />
          ))}
          <Skeleton className="h-4 w-full mt-4" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full last:w-3/4" />
          ))}
        </div>
      </div>
    </div>
  );
}

function RRLContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";

  const [papers, setPapers] = useState<Paper[]>([]);
  const [generatedText, setGeneratedText] = useState<string>("");
  const [citations, setCitations] = useState<Citation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPapers, setShowPapers] = useState(false);

  const parsePapers = useCallback(() => {
    try {
      const stored = sessionStorage.getItem("rrl_papers");
      if (!stored) return [];
      return JSON.parse(stored) as Paper[];
    } catch {
      return [];
    }
  }, []);

  const generateRRL = useCallback(
    async (papersToUse: Paper[]) => {
      if (!papersToUse.length || !query) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/generate-rrl", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ papers: papersToUse, query }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to generate RRL");
        }

        setGeneratedText(data.generatedText);
        setCitations(data.citations || []);
        toast.success("RRL generated successfully!");
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to generate RRL";
        setError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [query]
  );

  useEffect(() => {
    const parsed = parsePapers();
    setPapers(parsed);
    if (parsed.length > 0) {
      generateRRL(parsed);
    } else {
      setIsLoading(false);
      setError("No papers provided. Please go back and select papers first.");
    }
  }, [parsePapers, generateRRL]);

  if (!query) {
    return (
      <div className="container mx-auto px-4 max-w-5xl py-20 text-center">
        <h1 className="text-2xl font-semibold mb-4">Invalid page state</h1>
        <p className="text-muted-foreground mb-6">
          Please search for papers and select them before generating an RRL.
        </p>
        <Button asChild>
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 max-w-5xl py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="gap-2 -ml-2"
          >
            <Link href={`/results?query=${encodeURIComponent(query)}`}>
              <ArrowLeft className="h-4 w-4" />
              Back to Results
            </Link>
          </Button>
        </div>

        <div className="flex items-start justify-between flex-wrap gap-4 mb-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold">Review of Related Literature</h1>
            </div>
            <p className="text-muted-foreground">
              Topic:{" "}
              <span className="text-foreground font-medium">{query}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="info">
              <BookOpen className="h-3 w-3 mr-1" />
              {papers.length} paper{papers.length !== 1 ? "s" : ""}
            </Badge>

            {!isLoading && !error && (
              <ExportButtons
                rrlText={generatedText}
                citations={citations}
                query={query}
              />
            )}
          </div>
        </div>
      </div>

      <Separator className="mb-6" />

      {/* Error State */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/50 bg-destructive/10 p-4 mb-6">
          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium text-destructive">Generation failed</p>
            <p className="text-sm text-muted-foreground mt-1">{error}</p>
          </div>
          {papers.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => generateRRL(papers)}
              className="gap-2 flex-shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          )}
        </div>
      )}

      {/* Loading State */}
      {isLoading && <RRLSkeleton />}

      {/* Generated Content */}
      {!isLoading && !error && generatedText && (
        <div className="space-y-6">
          {/* Regenerate button */}
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => generateRRL(papers)}
              className="gap-2 text-xs h-8"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate
            </Button>
          </div>

          {/* RRL Editor */}
          <RRLEditor
            text={generatedText}
            onTextChange={setGeneratedText}
          />

          {/* Export Buttons (also at bottom for convenience) */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-sm text-muted-foreground">
              Export your RRL in different formats:
            </p>
            <ExportButtons
              rrlText={generatedText}
              citations={citations}
              query={query}
            />
          </div>

          {/* Citations */}
          {citations.length > 0 && <CitationList citations={citations} />}

          {/* Source Papers Toggle */}
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPapers(!showPapers)}
              className="gap-2 text-xs h-8 mb-3"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {showPapers ? "Hide" : "Show"} source papers ({papers.length})
            </Button>

            {showPapers && (
              <div className="space-y-3">
                {papers.map((paper, index) => (
                  <PaperCard key={paper.id} paper={paper} index={index} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function RRLFallback() {
  return (
    <div className="container mx-auto px-4 max-w-5xl py-8">
      <div className="mb-6 space-y-4">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-8 w-80" />
        <Skeleton className="h-5 w-48" />
      </div>
      <Separator className="mb-6" />
      <RRLSkeleton />
    </div>
  );
}

export default function RRLPage() {
  return (
    <Suspense fallback={<RRLFallback />}>
      <RRLContent />
    </Suspense>
  );
}
