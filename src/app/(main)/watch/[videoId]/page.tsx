"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AiSummaryPanel } from "@/components/video/ai-summary-panel";
import { CommentList } from "@/components/comments/comment-list";
import { SuggestedVideos } from "@/components/video/suggested-videos";
import { VideoActions } from "@/components/video/video-actions";
import { VideoPlayer } from "@/components/video/video-player";
import { useRecordView, useVideo } from "@/hooks/use-videos";
import { formatCompactNumber, formatRelativeTime } from "@/lib/utils";

export default function WatchPage({
  params,
}: {
  params: Promise<{ videoId: string }>;
}) {
  const { videoId } = use(params);
  const { data: video, isLoading } = useVideo(videoId);
  const { data: session } = useSession();
  const recordView = useRecordView(videoId);
  const [hasRecordedView, setHasRecordedView] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);

  function handleFirstPlay() {
    if (!hasRecordedView) {
      recordView.mutate();
      setHasRecordedView(true);
    }
  }

  if (isLoading || !video) {
    return (
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-4">
          <Skeleton className="aspect-video w-full rounded-xl" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const isOwner = session?.user?.id === video.channel.id;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0 space-y-4">
        <VideoPlayer
          playbackId={video.muxPlaybackId}
          title={video.title}
          thumbnailUrl={video.thumbnailUrl}
          onPlay={handleFirstPlay}
        />

        <h1 className="text-xl font-semibold leading-snug">{video.title}</h1>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/channel/${video.channel.handle}`}
            className="flex items-center gap-3"
          >
            <Avatar className="size-10">
              <AvatarImage src={video.channel.image ?? undefined} />
              <AvatarFallback>
                {video.channel.name?.[0]?.toUpperCase() ?? "?"}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{video.channel.name}</p>
              <p className="text-xs text-muted-foreground">@{video.channel.handle}</p>
            </div>
          </Link>

          {!isOwner && <Button className="rounded-full">Subscribe</Button>}

          <VideoActions
            videoId={video.id}
            likeCount={video.likeCount}
            dislikeCount={video.dislikeCount}
          />
        </div>

        <div className="rounded-xl bg-secondary/50 p-3 text-sm">
          <p className="mb-1 font-medium text-muted-foreground">
            {formatCompactNumber(video.viewCount)} views ·{" "}
            {formatRelativeTime(video.createdAt)}
          </p>
          <p className={showFullDescription ? "whitespace-pre-wrap" : "line-clamp-2 whitespace-pre-wrap"}>
            {video.description || "No description."}
          </p>
          {video.description && video.description.length > 140 && (
            <button
              className="mt-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              onClick={() => setShowFullDescription((v) => !v)}
            >
              {showFullDescription ? "Show less" : "Show more"}
            </button>
          )}
        </div>

        <AiSummaryPanel
          videoId={video.id}
          summary={video.aiSummary}
          tags={video.aiTags}
          isOwner={isOwner}
        />

        <CommentList videoId={video.id} />
      </div>

      <aside className="min-w-0">
        <SuggestedVideos excludeVideoId={video.id} />
      </aside>
    </div>
  );
}
