"use client";

import { useState } from "react";
import { ExternalLink, ChevronDown, ChevronUp, Quote, Calendar, TrendingUp } from "lucide-react";
import { Paper } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaperCardProps {
  paper: Paper;
  isSelected?: boolean;
  onToggleSelect?: (paper: Paper) => void;
  index?: number;
}

export function PaperCard({
  paper,
  isSelected = false,
  onToggleSelect,
  index,
}: PaperCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const authors =
    paper.authors.length > 0
      ? paper.authors
          .slice(0, 3)
          .map((a) => a.name)
          .join(", ") + (paper.authors.length > 3 ? ` +${paper.authors.length - 3} more` : "")
      : "Unknown Authors";

  const abstractPreview =
    paper.abstract
      ? paper.abstract.slice(0, 200) + (paper.abstract.length > 200 ? "..." : "")
      : null;

  const relevancePercent = paper.relevanceScore
    ? Math.round(paper.relevanceScore * 100)
    : null;

  return (
    <Card
      className={cn(
        "group transition-all duration-200 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 cursor-default",
        isSelected && "border-primary bg-primary/5 shadow-lg shadow-primary/10"
      )}
    >
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {onToggleSelect && (
            <div className="flex-shrink-0 mt-1">
              <button
                onClick={() => onToggleSelect(paper)}
                className={cn(
                  "h-5 w-5 rounded border-2 flex items-center justify-center transition-all duration-200",
                  isSelected
                    ? "bg-primary border-primary"
                    : "border-border hover:border-primary"
                )}
                aria-label={isSelected ? "Deselect paper" : "Select paper"}
              >
                {isSelected && (
                  <svg
                    className="h-3 w-3 text-primary-foreground"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex-1">
                <a
                  href={paper.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground font-semibold leading-tight hover:text-primary transition-colors duration-150 group-hover:text-primary/80 line-clamp-2"
                >
                  {index !== undefined && (
                    <span className="text-muted-foreground mr-2 font-normal">
                      {index + 1}.
                    </span>
                  )}
                  {paper.title}
                  <ExternalLink className="inline h-3.5 w-3.5 ml-1.5 opacity-50 group-hover:opacity-100 transition-opacity" />
                </a>
              </div>
              {relevancePercent !== null && (
                <Badge
                  variant={
                    relevancePercent >= 70
                      ? "success"
                      : relevancePercent >= 40
                      ? "warning"
                      : "outline"
                  }
                  className="flex-shrink-0 text-xs"
                >
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {relevancePercent}%
                </Badge>
              )}
            </div>

            <p className="text-sm text-muted-foreground mb-3 line-clamp-1">
              {authors}
            </p>

            <div className="flex items-center flex-wrap gap-2 mb-3">
              {paper.year && (
                <Badge variant="info" className="text-xs">
                  <Calendar className="h-3 w-3 mr-1" />
                  {paper.year}
                </Badge>
              )}
              {paper.citationCount > 0 && (
                <Badge variant="secondary" className="text-xs">
                  <Quote className="h-3 w-3 mr-1" />
                  {paper.citationCount.toLocaleString()} citations
                </Badge>
              )}
            </div>

            {paper.abstract && (
              <div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {isExpanded ? paper.abstract : abstractPreview}
                </p>
                {paper.abstract.length > 200 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="mt-1 h-7 px-2 text-xs text-primary hover:text-primary/80"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-3 w-3 mr-1" /> Show less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3 w-3 mr-1" /> Show more
                      </>
                    )}
                  </Button>
                )}
              </div>
            )}

            {!paper.abstract && (
              <p className="text-sm text-muted-foreground/60 italic">
                No abstract available
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
