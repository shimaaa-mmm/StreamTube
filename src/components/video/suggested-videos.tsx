"use client";

import { useInfiniteVideos } from "@/hooks/use-videos";

import { VideoListItem } from "./video-list-item";

export function SuggestedVideos({ excludeVideoId }: { excludeVideoId: string }) {
  const { data, isLoading } = useInfiniteVideos();
  const videos = (data?.pages.flatMap((p) => p.items) ?? []).filter(
    (v) => v.id !== excludeVideoId
  );

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {videos.map((video) => (
        <VideoListItem key={video.id} video={video} />
      ))}
    </div>
  );
}
