"use client";

import { useInfiniteVideos } from "@/hooks/use-videos";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";

import { VideoCard } from "./video-card";
import { VideoCardSkeleton } from "./video-card-skeleton";

export function VideoGrid({
  categorySlug,
  query,
  channelHandle,
}: {
  categorySlug?: string;
  query?: string;
  channelHandle?: string;
}) {
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteVideos({ categorySlug, query, channelHandle });

  const sentinelRef = useInfiniteScroll({
    onIntersect: fetchNextPage,
    enabled: Boolean(hasNextPage) && !isFetchingNextPage,
  });

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-2 py-24 text-center text-muted-foreground">
        <p>Something went wrong loading videos.</p>
      </div>
    );
  }

  const videos = data?.pages.flatMap((page) => page.items) ?? [];

  if (!isLoading && videos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-24 text-center text-muted-foreground">
        <p>No videos here yet.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => <VideoCardSkeleton key={i} />)
          : videos.map((video) => <VideoCard key={video.id} video={video} />)}
      </div>

      {/* Sentinel: fetches the next page once scrolled into view */}
      <div ref={sentinelRef} className="h-1" />

      {isFetchingNextPage && (
        <div className="grid grid-cols-1 gap-x-4 gap-y-8 pt-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <VideoCardSkeleton key={i} />
          ))}
        </div>
      )}
    </div>
  );
}
