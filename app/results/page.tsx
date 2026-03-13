"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Sparkles,
  AlertCircle,
  CheckSquare,
  Square,
} from "lucide-react";
import { Paper } from "@/types";
import { PaperCard } from "@/components/PaperCard";
import { PaperSkeletonList } from "@/components/PaperSkeleton";
import { SearchBar } from "@/components/SearchBar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import Link from "next/link";

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("query") || "";

  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedPapers, setSelectedPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const fetchPapers = useCallback(async () => {
    if (!query) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setPapers([]);
    setSelectedPapers([]);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, limit: 20 }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to search papers");
      }

      setPapers(data.papers || []);
      setTotal(data.total || 0);

      if (data.papers?.length === 0) {
        toast.info("No papers found for this query. Try different keywords.");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchPapers();
  }, [fetchPapers]);

  const handleToggleSelect = (paper: Paper) => {
    setSelectedPapers((prev) => {
      const isSelected = prev.some((p) => p.id === paper.id);
      if (isSelected) {
        return prev.filter((p) => p.id !== paper.id);
      }
      if (prev.length >= 10) {
        toast.warning("You can select up to 10 papers for RRL generation.");
        return prev;
      }
      return [...prev, paper];
    });
  };

  const handleSelectAll = () => {
    if (selectedPapers.length === papers.length) {
      setSelectedPapers([]);
    } else {
      const toSelect = papers.slice(0, 10);
      setSelectedPapers(toSelect);
      if (papers.length > 10) {
        toast.info("Selected top 10 papers (maximum for RRL generation).");
      }
    }
  };

  const handleGenerateRRL = () => {
    if (selectedPapers.length === 0) {
      toast.error("Please select at least one paper to generate an RRL.");
      return;
    }

    // Store papers in sessionStorage to avoid URL length limits
    sessionStorage.setItem("rrl_papers", JSON.stringify(selectedPapers));
    const queryParam = encodeURIComponent(query);
    router.push(`/rrl?query=${queryParam}`);
  };

  if (!query) {
    return (
      <div className="container mx-auto px-4 max-w-5xl py-20 text-center">
        <h1 className="text-2xl font-semibold mb-4">No search query provided</h1>
        <p className="text-muted-foreground mb-6">
          Please go back to the homepage and enter a search query.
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
          <Button variant="ghost" size="sm" asChild className="gap-2 -ml-2">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        </div>

        <div className="mb-5">
          <SearchBar initialQuery={query} />
        </div>

        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-semibold">
              Results for{" "}
              <span className="text-primary">&ldquo;{query}&rdquo;</span>
            </h1>
            {!isLoading && papers.length > 0 && (
              <Badge variant="secondary">
                {papers.length} ranked papers
                {total > 20 && ` (from ${total.toLocaleString()} total)`}
              </Badge>
            )}
          </div>

          {!isLoading && papers.length > 0 && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSelectAll}
                className="gap-2 text-xs h-8"
              >
                {selectedPapers.length === papers.length ? (
                  <>
                    <Square className="h-3.5 w-3.5" />
                    Deselect All
                  </>
                ) : (
                  <>
                    <CheckSquare className="h-3.5 w-3.5" />
                    Select All
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>

      <Separator className="mb-6" />

      {/* Error State */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/50 bg-destructive/10 p-4 mb-6">
          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
          <div>
            <p className="font-medium text-destructive">Search failed</p>
            <p className="text-sm text-muted-foreground mt-0.5">{error}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchPapers}
            className="ml-auto"
          >
            Retry
          </Button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <BookOpen className="h-4 w-4 animate-pulse" />
            <span>Searching OpenAlex and ranking papers...</span>
          </div>
          <PaperSkeletonList count={5} />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && papers.length === 0 && (
        <div className="text-center py-16">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h2 className="text-lg font-semibold mb-2">No papers found</h2>
          <p className="text-muted-foreground mb-6">
            Try different keywords or broaden your search terms.
          </p>
          <Button asChild>
            <Link href="/">Try another search</Link>
          </Button>
        </div>
      )}

      {/* Results */}
      {!isLoading && papers.length > 0 && (
        <div className="space-y-3">
          {papers.map((paper, index) => (
            <PaperCard
              key={paper.id}
              paper={paper}
              isSelected={selectedPapers.some((p) => p.id === paper.id)}
              onToggleSelect={handleToggleSelect}
              index={index}
            />
          ))}
        </div>
      )}

      {/* Generate RRL Floating Button */}
      {selectedPapers.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          <div className="glass border border-border rounded-2xl shadow-2xl shadow-black/40 p-3 flex items-center gap-3">
            <div className="text-sm font-medium px-2">
              <span className="text-primary font-bold">
                {selectedPapers.length}
              </span>{" "}
              paper{selectedPapers.length !== 1 ? "s" : ""} selected
            </div>
            <Button
              onClick={handleGenerateRRL}
              variant="gradient"
              size="default"
              className="gap-2 rounded-xl"
            >
              <Sparkles className="h-4 w-4" />
              Generate RRL
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function ResultsFallback() {
  return (
    <div className="container mx-auto px-4 max-w-5xl py-8">
      <div className="mb-6 space-y-4">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-7 w-64" />
      </div>
      <Separator className="mb-6" />
      <PaperSkeletonList count={5} />
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<ResultsFallback />}>
      <ResultsContent />
    </Suspense>
  );
}
