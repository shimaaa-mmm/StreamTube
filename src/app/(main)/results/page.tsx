import { Suspense } from "react";

import { VideoGrid } from "@/components/video/video-grid";

export default function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <Suspense>
      <ResultsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResultsContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;

  return (
    <div>
      {q && (
        <p className="mb-4 text-sm text-muted-foreground">
          Search results for <span className="font-medium text-foreground">&quot;{q}&quot;</span>
        </p>
      )}
      <VideoGrid query={q} categorySlug={category} />
    </div>
  );
}
