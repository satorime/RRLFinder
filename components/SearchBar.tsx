"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  initialQuery?: string;
  size?: "default" | "large";
  placeholder?: string;
  className?: string;
}

export function SearchBar({
  initialQuery = "",
  size = "default",
  placeholder = "Enter research topic or keywords...",
  className,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setIsLoading(true);
    router.push(`/results?query=${encodeURIComponent(trimmed)}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("flex w-full items-center gap-2", className)}
    >
      <div className="relative flex-1">
        <Search
          className={cn(
            "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none",
            size === "large" ? "h-5 w-5 left-4" : "h-4 w-4"
          )}
        />
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          disabled={isLoading}
          className={cn(
            "transition-all duration-200",
            size === "large"
              ? "h-14 pl-12 pr-4 text-base rounded-xl border-2 border-border focus-visible:border-primary focus-visible:ring-0 bg-card"
              : "pl-9"
          )}
        />
      </div>
      <Button
        type="submit"
        disabled={isLoading || !query.trim()}
        variant={size === "large" ? "gradient" : "default"}
        size={size === "large" ? "xl" : "default"}
        className={cn(size === "large" && "rounded-xl min-w-[120px]")}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Searching...
          </>
        ) : (
          <>
            <Search className={cn("mr-2", size === "large" ? "h-5 w-5" : "h-4 w-4")} />
            Search
          </>
        )}
      </Button>
    </form>
  );
}
