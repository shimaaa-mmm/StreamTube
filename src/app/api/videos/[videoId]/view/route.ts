import { NextRequest, NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { videos, watchHistory } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ videoId: string }> }
) {
  const { videoId } = await params;

  await db
    .update(videos)
    .set({ viewCount: sql`${videos.viewCount} + 1` })
    .where(eq(videos.id, videoId));

  // Watch history is only tracked for signed-in users.
  const session = await auth();
  if (session?.user?.id) {
    await db
      .insert(watchHistory)
      .values({ userId: session.user.id, videoId })
      .onConflictDoUpdate({
        target: [watchHistory.userId, watchHistory.videoId],
        set: { watchedAt: new Date() },
      });
  }

  return NextResponse.json({ ok: true });
}
