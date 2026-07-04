import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

interface StudioVideo {
  id: string;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  visibility: "public" | "unlisted" | "private";
  status: "uploading" | "processing" | "ready" | "failed";
  viewCount: number;
  createdAt: string;
}

async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export function useStudioVideos() {
  return useQuery({
    queryKey: ["studio-videos"],
    queryFn: () => fetchJSON<{ items: StudioVideo[] }>("/api/studio/videos"),
  });
}

export function useUpdateStudioVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ videoId, ...body }: { videoId: string } & Partial<StudioVideo>) =>
      fetchJSON(`/api/studio/videos/${videoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["studio-videos"] }),
  });
}

export function useDeleteStudioVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (videoId: string) =>
      fetchJSON(`/api/studio/videos/${videoId}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["studio-videos"] }),
  });
}

export type { StudioVideo };
