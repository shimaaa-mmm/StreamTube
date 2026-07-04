import { Suspense } from "react";

import { CategoryChips } from "@/components/video/category-chips";
import { VideoGrid } from "@/components/video/video-grid";

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Suspense>
        <CategoryChips />
      </Suspense>
      <Suspense>
        <HomeGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function HomeGrid({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  return <VideoGrid categorySlug={category} />;
}
