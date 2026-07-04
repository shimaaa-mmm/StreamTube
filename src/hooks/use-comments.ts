import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import type { CommentData, PaginatedResponse } from "@/types";

const PAGE_SIZE = 20;

async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

/** Top-level comments for a video. Replies are fetched lazily per-thread. */
export function useInfiniteComments(videoId: string) {
  return useInfiniteQuery({
    queryKey: ["comments", videoId],
    queryFn: ({ pageParam }) => {
      const searchParams = new URLSearchParams();
      searchParams.set("videoId", videoId);
      searchParams.set("limit", String(PAGE_SIZE));
      if (pageParam) searchParams.set("cursor", pageParam);

      return fetchJSON<PaginatedResponse<CommentData>>(
        `/api/comments?${searchParams.toString()}`
      );
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(videoId),
  });
}

/** Replies for a single comment thread — only fetched once "View replies" is clicked. */
export function useCommentReplies(commentId: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: ["comment-replies", commentId],
    queryFn: ({ pageParam }) => {
      const searchParams = new URLSearchParams();
      searchParams.set("parentId", commentId);
      searchParams.set("limit", "10");
      if (pageParam) searchParams.set("cursor", pageParam);

      return fetchJSON<PaginatedResponse<CommentData>>(
        `/api/comments?${searchParams.toString()}`
      );
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled,
  });
}

export function usePostComment(videoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { content: string; parentId?: string }) =>
      fetchJSON<CommentData>("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, ...input }),
      }),
    onSuccess: (_data, variables) => {
      const key = variables.parentId
        ? ["comment-replies", variables.parentId]
        : ["comments", videoId];
      queryClient.invalidateQueries({ queryKey: key });
    },
  });
}
