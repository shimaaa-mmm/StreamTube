import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PlayerState {
  volume: number; // 0..1
  isMuted: boolean;
  playbackRate: number;
  isTheaterMode: boolean;
  isAutoplayEnabled: boolean;
  quality: "auto" | "1080p" | "720p" | "480p" | "360p";

  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setPlaybackRate: (rate: number) => void;
  toggleTheaterMode: () => void;
  toggleAutoplay: () => void;
  setQuality: (quality: PlayerState["quality"]) => void;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set) => ({
      volume: 1,
      isMuted: false,
      playbackRate: 1,
      isTheaterMode: false,
      isAutoplayEnabled: true,
      quality: "auto",

      setVolume: (volume) => set({ volume, isMuted: volume === 0 }),
      toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
      setPlaybackRate: (playbackRate) => set({ playbackRate }),
      toggleTheaterMode: () =>
        set((state) => ({ isTheaterMode: !state.isTheaterMode })),
      toggleAutoplay: () =>
        set((state) => ({ isAutoplayEnabled: !state.isAutoplayEnabled })),
      setQuality: (quality) => set({ quality }),
    }),
    {
      name: "player-settings-storage",
      partialize: (state) => ({
        volume: state.volume,
        isMuted: state.isMuted,
        playbackRate: state.playbackRate,
        isAutoplayEnabled: state.isAutoplayEnabled,
        quality: state.quality,
      }),
    }
  )
);
