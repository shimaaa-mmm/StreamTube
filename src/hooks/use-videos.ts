import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { PaginatedResponse, VideoCardData, VideoDetail } from "@/types";

const PAGE_SIZE = 12;

async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

/** Home feed / category feed — infinite scroll powered by useInfiniteQuery */
export function useInfiniteVideos(
  params: { categorySlug?: string; query?: string; channelHandle?: string } = {}
) {
  const { categorySlug, query, channelHandle } = params;

  return useInfiniteQuery({
    queryKey: ["videos", { categorySlug, query, channelHandle }],
    queryFn: ({ pageParam }) => {
      const searchParams = new URLSearchParams();
      searchParams.set("limit", String(PAGE_SIZE));
      if (pageParam) searchParams.set("cursor", pageParam);
      if (categorySlug) searchParams.set("category", categorySlug);
      if (query) searchParams.set("q", query);
      if (channelHandle) searchParams.set("channel", channelHandle);

      return fetchJSON<PaginatedResponse<VideoCardData>>(
        `/api/videos?${searchParams.toString()}`
      );
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useVideo(videoId: string) {
  return useQuery({
    queryKey: ["video", videoId],
    queryFn: () => fetchJSON<VideoDetail>(`/api/videos/${videoId}`),
    enabled: Boolean(videoId),
  });
}

export function useRecordView(videoId: string) {
  return useMutation({
    mutationFn: () =>
      fetchJSON(`/api/videos/${videoId}/view`, { method: "POST" }),
  });
}

export function useVideoReaction(videoId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (type: "like" | "dislike") =>
      fetchJSON(`/api/videos/${videoId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      }),
    // Optimistic update so like counts feel instant
    onMutate: async (type) => {
      await queryClient.cancelQueries({ queryKey: ["video", videoId] });
      const previous = queryClient.getQueryData<VideoDetail>(["video", videoId]);

      if (previous) {
        queryClient.setQueryData<VideoDetail>(["video", videoId], {
          ...previous,
          likeCount:
            type === "like" ? previous.likeCount + 1 : previous.likeCount,
          dislikeCount:
            type === "dislike"
              ? previous.dislikeCount + 1
              : previous.dislikeCount,
        });
      }
      return { previous };
    },
    onError: (_err, _type, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["video", videoId], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["video", videoId] });
    },
  });
}
