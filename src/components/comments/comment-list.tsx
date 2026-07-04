"use client";

import { useInfiniteComments, usePostComment } from "@/hooks/use-comments";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";

import { CommentForm } from "./comment-form";
import { CommentItem } from "./comment-item";

export function CommentList({ videoId }: { videoId: string }) {
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteComments(videoId);
  const postComment = usePostComment(videoId);

  const sentinelRef = useInfiniteScroll({
    onIntersect: fetchNextPage,
    enabled: Boolean(hasNextPage) && !isFetchingNextPage,
  });

  const comments = data?.pages.flatMap((p) => p.items) ?? [];
  const totalLoaded = comments.length;

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-medium">
        {totalLoaded} Comment{totalLoaded === 1 ? "" : "s"}
      </h2>

      <CommentForm
        onSubmit={async (content) => {
          await postComment.mutateAsync({ content });
        }}
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading comments…</p>
      ) : (
        <div className="flex flex-col gap-6">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} videoId={videoId} />
          ))}
        </div>
      )}

      <div ref={sentinelRef} className="h-1" />
    </div>
  );
}
