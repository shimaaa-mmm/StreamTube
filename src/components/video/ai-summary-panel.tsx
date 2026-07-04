"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";

export function AiSummaryPanel({
  videoId,
  summary,
  tags,
  isOwner,
}: {
  videoId: string;
  summary: string | null;
  tags: string[] | null;
  isOwner: boolean;
}) {
  const queryClient = useQueryClient();
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generateSummary() {
    setIsGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to generate summary");
      }
      await queryClient.invalidateQueries({ queryKey: ["video", videoId] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsGenerating(false);
    }
  }

  if (!summary && !isOwner) return null;

  return (
    <div className="rounded-xl border border-border bg-secondary/50 p-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-medium">
        <Sparkles className="size-4 text-primary" />
        AI summary
      </div>

      {summary ? (
        <p className="text-sm leading-relaxed text-foreground">{summary}</p>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            No summary yet. Generate one from the video description.
          </p>
          {isOwner && (
            <Button
              size="sm"
              variant="secondary"
              className="w-fit gap-2"
              onClick={generateSummary}
              disabled={isGenerating}
            >
              <Sparkles className="size-4" />
              {isGenerating ? "Generating…" : "Generate summary"}
            </Button>
          )}
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      )}

      {tags && tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
