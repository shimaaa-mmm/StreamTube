import { Clapperboard } from "lucide-react";

export default function ShortsPage() {
  return (
    <div className="flex h-[70vh] flex-col items-center justify-center gap-3 text-center text-muted-foreground">
      <Clapperboard className="size-10" />
      <p className="text-lg font-medium text-foreground">Shorts is coming soon</p>
      <p className="max-w-sm text-sm">
        This is a placeholder — build a vertical, snap-scrolling feed here
        (same data model as regular videos, just a different `VideoPlayer`
        layout and a `isShort` flag on the video).
      </p>
    </div>
  );
}
