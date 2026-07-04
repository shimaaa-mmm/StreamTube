import { Suspense } from "react";

import { CategoryChips } from "@/components/video/category-chips";
import { VideoGrid } from "@/components/video/video-grid";

export default function ExplorePage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Explore</h1>
      <Suspense>
        <CategoryChips />
      </Suspense>
      <Suspense>
        <VideoGrid />
      </Suspense>
    </div>
  );
}
