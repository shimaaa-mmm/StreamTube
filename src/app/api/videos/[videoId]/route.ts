import { NextRequest, NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { categories, users, videoReactions, videos } from "@/db/schema";
import type { VideoDetail } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ videoId: string }> }
) {
  const { videoId } = await params;

  const [row] = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      thumbnailUrl: videos.thumbnailUrl,
      muxPlaybackId: videos.muxPlaybackId,
      duration: videos.duration,
      viewCount: videos.viewCount,
      createdAt: videos.createdAt,
      aiSummary: videos.aiSummary,
      aiTags: videos.aiTags,
      channelId: users.id,
      channelName: users.name,
      channelHandle: users.handle,
      channelImage: users.image,
      categoryId: categories.id,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(videos)
    .innerJoin(users, eq(videos.userId, users.id))
    .leftJoin(categories, eq(videos.categoryId, categories.id))
    .where(eq(videos.id, videoId))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  const [{ likeCount }] = await db
    .select({ likeCount: sql<number>`count(*)::int` })
    .from(videoReactions)
    .where(and(eq(videoReactions.videoId, videoId), eq(videoReactions.type, "like")));

  const [{ dislikeCount }] = await db
    .select({ dislikeCount: sql<number>`count(*)::int` })
    .from(videoReactions)
    .where(and(eq(videoReactions.videoId, videoId), eq(videoReactions.type, "dislike")));

  const detail: VideoDetail = {
    id: row.id,
    title: row.title,
    description: row.description,
    thumbnailUrl: row.thumbnailUrl,
    muxPlaybackId: row.muxPlaybackId,
    duration: row.duration ?? 0,
    viewCount: row.viewCount,
    createdAt: row.createdAt.toISOString(),
    aiSummary: row.aiSummary,
    aiTags: row.aiTags,
    likeCount,
    dislikeCount,
    channel: {
      id: row.channelId,
      name: row.channelName,
      handle: row.channelHandle,
      image: row.channelImage,
    },
    category: row.categoryId
      ? { id: row.categoryId, name: row.categoryName!, slug: row.categorySlug! }
      : null,
  };

  return NextResponse.json(detail);
}
