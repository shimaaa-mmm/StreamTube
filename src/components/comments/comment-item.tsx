"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useCommentReplies, usePostComment } from "@/hooks/use-comments";
import { formatRelativeTime } from "@/lib/utils";
import type { CommentData } from "@/types";

import { CommentForm } from "./comment-form";

export function CommentItem({
  comment,
  videoId,
}: {
  comment: CommentData;
  videoId: string;
}) {
  const [isReplying, setIsReplying] = useState(false);
  const [showReplies, setShowReplies] = useState(false);

  const repliesQuery = useCommentReplies(comment.id, showReplies);
  const postComment = usePostComment(videoId);

  const replies = repliesQuery.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="flex gap-3">
      <Avatar className="size-9 shrink-0">
        <AvatarImage src={comment.user.image ?? undefined} />
        <AvatarFallback>{comment.user.name?.[0]?.toUpperCase() ?? "?"}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium">{comment.user.name}</span>
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(comment.createdAt)}
          </span>
        </div>
        <p className="mt-0.5 whitespace-pre-wrap text-sm">{comment.content}</p>

        <div className="mt-1 flex items-center gap-1">
          <Button variant="ghost" size="icon" className="size-7 rounded-full">
            <ThumbsUp className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="size-7 rounded-full">
            <ThumbsDown className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => setIsReplying((v) => !v)}
          >
            Reply
          </Button>
        </div>

        {isReplying && (
          <div className="mt-2">
            <CommentForm
              placeholder={`Reply to ${comment.user.name ?? "this comment"}…`}
              autoFocus
              onCancel={() => setIsReplying(false)}
              onSubmit={async (content) => {
                await postComment.mutateAsync({ content, parentId: comment.id });
                setShowReplies(true);
              }}
            />
          </div>
        )}

        {comment.replyCount > 0 && (
          <div className="mt-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 text-xs font-medium text-primary"
              onClick={() => setShowReplies((v) => !v)}
            >
              {showReplies ? "Hide" : "View"} {comment.replyCount}{" "}
              {comment.replyCount === 1 ? "reply" : "replies"}
            </Button>

            {showReplies && (
              <div className="mt-3 flex flex-col gap-4 border-l border-border pl-4">
                {replies.map((reply) => (
                  <CommentItem key={reply.id} comment={reply} videoId={videoId} />
                ))}
                {repliesQuery.hasNextPage && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-fit text-xs"
                    onClick={() => repliesQuery.fetchNextPage()}
                    disabled={repliesQuery.isFetchingNextPage}
                  >
                    Show more replies
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
