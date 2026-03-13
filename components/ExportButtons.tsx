"use client";

import { useState } from "react";
import {
  Copy,
  CheckCheck,
  FileDown,
  FileText,
  Loader2,
} from "lucide-react";
import { Citation } from "@/types";
import { Button } from "@/components/ui/button";
import {
  copyToClipboard,
  exportAsMarkdown,
  exportAsDocx,
} from "@/lib/export";
import { toast } from "sonner";

interface ExportButtonsProps {
  rrlText: string;
  citations: Citation[];
  query: string;
}

export function ExportButtons({
  rrlText,
  citations,
  query,
}: ExportButtonsProps) {
  const [copiedRRL, setCopiedRRL] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  const handleCopyRRL = async () => {
    try {
      await copyToClipboard(rrlText);
      setCopiedRRL(true);
      toast.success("RRL text copied to clipboard!");
      setTimeout(() => setCopiedRRL(false), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleExportMarkdown = () => {
    try {
      exportAsMarkdown(rrlText, citations, query);
      toast.success("Markdown file downloaded!");
    } catch {
      toast.error("Failed to export as Markdown");
    }
  };

  const handleExportDocx = async () => {
    setIsExportingDocx(true);
    try {
      await exportAsDocx(rrlText, citations, query);
      toast.success("Word document downloaded!");
    } catch (err) {
      console.error("Export error:", err);
      toast.error("Failed to export as .docx");
    } finally {
      setIsExportingDocx(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopyRRL}
        className="gap-2"
      >
        {copiedRRL ? (
          <>
            <CheckCheck className="h-4 w-4 text-emerald-400" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copy RRL
          </>
        )}
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={handleExportMarkdown}
        className="gap-2"
      >
        <FileText className="h-4 w-4" />
        Export Markdown
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={handleExportDocx}
        disabled={isExportingDocx}
        className="gap-2"
      >
        {isExportingDocx ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Exporting...
          </>
        ) : (
          <>
            <FileDown className="h-4 w-4" />
            Export .docx
          </>
        )}
      </Button>
    </div>
  );
}
