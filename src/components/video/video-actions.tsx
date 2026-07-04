"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp, Share2, Bookmark, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useVideoReaction } from "@/hooks/use-videos";
import { formatCompactNumber } from "@/lib/utils";

export function VideoActions({
  videoId,
  likeCount,
  dislikeCount,
  onRequestSummary,
}: {
  videoId: string;
  likeCount: number;
  dislikeCount: number;
  onRequestSummary?: () => void;
}) {
  const react = useVideoReaction(videoId);
  const [pending, setPending] = useState<"like" | "dislike" | null>(null);

  function handleReact(type: "like" | "dislike") {
    setPending(type);
    react.mutate(type, { onSettled: () => setPending(null) });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center overflow-hidden rounded-full border border-border">
        <Button
          variant="ghost"
          className="gap-2 rounded-none rounded-l-full"
          onClick={() => handleReact("like")}
          disabled={pending !== null}
        >
          <ThumbsUp className="size-4" />
          {formatCompactNumber(likeCount)}
        </Button>
        <div className="h-5 w-px bg-border" />
        <Button
          variant="ghost"
          className="rounded-none rounded-r-full px-3"
          onClick={() => handleReact("dislike")}
          disabled={pending !== null}
        >
          <ThumbsDown className="size-4" />
          <span className="sr-only">{dislikeCount} dislikes</span>
        </Button>
      </div>

      <Button
        variant="secondary"
        className="gap-2"
        onClick={() => {
          navigator.clipboard.writeText(window.location.href);
          toast.success("Link copied to clipboard");
        }}
      >
        <Share2 className="size-4" /> Share
      </Button>

      <Button variant="secondary" className="gap-2">
        <Bookmark className="size-4" /> Save
      </Button>

      {onRequestSummary && (
        <Button variant="secondary" className="gap-2" onClick={onRequestSummary}>
          <Sparkles className="size-4" /> AI summary
        </Button>
      )}
    </div>
  );
}
