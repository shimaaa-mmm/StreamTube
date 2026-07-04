"use client";

import MuxPlayer from "@mux/mux-player-react";

import { usePlayerStore } from "@/store/use-player-store";

interface VideoPlayerProps {
  playbackId: string | null;
  title: string;
  thumbnailUrl?: string | null;
  autoPlay?: boolean;
  onEnded?: () => void;
  onPlay?: () => void;
}

export function VideoPlayer({
  playbackId,
  title,
  thumbnailUrl,
  autoPlay = false,
  onEnded,
  onPlay,
}: VideoPlayerProps) {
  const { volume, isMuted, playbackRate } = usePlayerStore();

  if (!playbackId) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-black text-sm text-white/70">
        Video is still processing…
      </div>
    );
  }

  return (
    <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
      <MuxPlayer
        playbackId={playbackId}
        metadata={{ video_title: title }}
        streamType="on-demand"
        poster={thumbnailUrl ?? undefined}
        autoPlay={autoPlay}
        volume={isMuted ? 0 : volume}
        playbackRate={playbackRate}
        onEnded={onEnded}
        onPlay={onPlay}
        accentColor="var(--primary)"
        style={{ height: "100%", width: "100%" }}
      />
    </div>
  );
}
