"use client";

import { useState } from "react";
import { Copy, Edit3, Eye, CheckCheck, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { copyToClipboard } from "@/lib/export";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface RRLEditorProps {
  text: string;
  onTextChange?: (text: string) => void;
}

export function RRLEditor({ text, onTextChange }: RRLEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editedText, setEditedText] = useState(text);

  const wordCount = (editedText || text)
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
  const charCount = (editedText || text).length;

  const handleCopy = async () => {
    try {
      await copyToClipboard(editedText || text);
      setCopied(true);
      toast.success("RRL copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      onTextChange?.(editedText);
      toast.success("Changes saved!");
    }
    setIsEditing(!isEditing);
  };

  const displayText = editedText || text;

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-base">Generated RRL</h3>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {wordCount} words
            </Badge>
            <Badge variant="outline" className="text-xs">
              {charCount} chars
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEditToggle}
              className="h-8 gap-1.5 text-xs"
            >
              {isEditing ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Save & Preview
                </>
              ) : (
                <>
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-8 gap-1.5 text-xs"
            >
              {copied ? (
                <>
                  <CheckCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <Textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className="min-h-[400px] text-sm leading-relaxed resize-y font-serif"
            placeholder="Your generated RRL will appear here..."
          />
        ) : (
          <div
            className={cn(
              "rounded-md border border-input bg-background/50 p-4 min-h-[400px]",
              "text-sm leading-relaxed text-foreground font-serif"
            )}
          >
            {displayText.split("\n\n").map((paragraph, i) => (
              <p key={i} className="mb-4 last:mb-0">
                {paragraph}
              </p>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
