"use client";

import { useState } from "react";
import { Copy, CheckCheck, BookMarked } from "lucide-react";
import { Citation } from "@/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { copyToClipboard } from "@/lib/export";
import { toast } from "sonner";

interface CitationItemProps {
  citation: string;
  index: number;
}

function CitationItem({ citation, index }: CitationItemProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await copyToClipboard(citation);
      setCopied(true);
      toast.success("Citation copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy citation");
    }
  };

  return (
    <div className="group flex items-start gap-3 p-3 rounded-lg border border-border/50 hover:border-border hover:bg-accent/50 transition-all duration-150">
      <span className="text-xs font-mono text-muted-foreground mt-0.5 w-6 flex-shrink-0 text-right">
        [{index + 1}]
      </span>
      <p className="flex-1 text-sm text-muted-foreground leading-relaxed font-mono">
        {citation}
      </p>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleCopy}
        className="h-7 w-7 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Copy citation"
      >
        {copied ? (
          <CheckCheck className="h-3.5 w-3.5 text-emerald-400" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </Button>
    </div>
  );
}

interface CitationListProps {
  citations: Citation[];
}

export function CitationList({ citations }: CitationListProps) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [activeTab, setActiveTab] = useState("apa");

  const getFormatCitations = (format: string): string[] => {
    switch (format) {
      case "apa":
        return citations.map((c) => c.apa);
      case "ieee":
        return citations.map((c) => c.ieee);
      case "mla":
        return citations.map((c) => c.mla);
      case "bibtex":
        return citations.map((c) => c.bibtex);
      default:
        return citations.map((c) => c.apa);
    }
  };

  const handleCopyAll = async () => {
    try {
      const allCitations = getFormatCitations(activeTab).join("\n\n");
      await copyToClipboard(allCitations);
      setCopiedAll(true);
      toast.success(`All ${activeTab.toUpperCase()} citations copied!`);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      toast.error("Failed to copy citations");
    }
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <BookMarked className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-base">References & Citations</h3>
            <span className="text-sm text-muted-foreground">
              ({citations.length} papers)
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopyAll}
            className="h-8 gap-1.5 text-xs"
          >
            {copiedAll ? (
              <>
                <CheckCheck className="h-3.5 w-3.5 text-emerald-400" />
                Copied all!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy all
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs
          defaultValue="apa"
          onValueChange={(val) => setActiveTab(val)}
        >
          <TabsList className="mb-4">
            <TabsTrigger value="apa">APA</TabsTrigger>
            <TabsTrigger value="ieee">IEEE</TabsTrigger>
            <TabsTrigger value="mla">MLA</TabsTrigger>
            <TabsTrigger value="bibtex">BibTeX</TabsTrigger>
          </TabsList>

          {["apa", "ieee", "mla", "bibtex"].map((format) => (
            <TabsContent key={format} value={format}>
              <div className="space-y-2">
                {getFormatCitations(format).map((citation, i) => (
                  <CitationItem key={i} citation={citation} index={i} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
