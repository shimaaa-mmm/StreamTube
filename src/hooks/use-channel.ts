import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ChannelData } from "@/types";

async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export function useChannel(handle: string) {
  return useQuery({
    queryKey: ["channel", handle],
    queryFn: () => fetchJSON<ChannelData>(`/api/channels/${handle}`),
    enabled: Boolean(handle),
  });
}

export function useToggleSubscription(handle: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      fetchJSON<{ subscribed: boolean }>(`/api/channels/${handle}/subscribe`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["channel", handle] });
    },
  });
}
