import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, ilike, lt } from "drizzle-orm";

import { db } from "@/db";
import { categories, users, videos } from "@/db/schema";
import type { PaginatedResponse, VideoCardData } from "@/types";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const limit = Math.min(Number(searchParams.get("limit") ?? 12), 50);
  const cursor = searchParams.get("cursor"); // ISO date string of last item's createdAt
  const categorySlug = searchParams.get("category");
  const query = searchParams.get("q");
  const channelHandle = searchParams.get("channel");

  const conditions = [eq(videos.visibility, "public"), eq(videos.status, "ready")];

  if (cursor) {
    conditions.push(lt(videos.createdAt, new Date(cursor)));
  }
  if (query) {
    conditions.push(ilike(videos.title, `%${query}%`));
  }

  if (channelHandle) {
    const [channel] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.handle, channelHandle))
      .limit(1);
    if (channel) conditions.push(eq(videos.userId, channel.id));
  }

  let categoryId: string | undefined;
  if (categorySlug) {
    const [category] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, categorySlug))
      .limit(1);
    categoryId = category?.id;
    if (categoryId) conditions.push(eq(videos.categoryId, categoryId));
  }

  const rows = await db
    .select({
      id: videos.id,
      title: videos.title,
      thumbnailUrl: videos.thumbnailUrl,
      duration: videos.duration,
      viewCount: videos.viewCount,
      createdAt: videos.createdAt,
      channelId: users.id,
      channelName: users.name,
      channelHandle: users.handle,
      channelImage: users.image,
    })
    .from(videos)
    .innerJoin(users, eq(videos.userId, users.id))
    .where(and(...conditions))
    .orderBy(desc(videos.createdAt))
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit);

  const items: VideoCardData[] = page.map((row) => ({
    id: row.id,
    title: row.title,
    thumbnailUrl: row.thumbnailUrl,
    duration: row.duration ?? 0,
    viewCount: row.viewCount,
    createdAt: row.createdAt.toISOString(),
    channel: {
      id: row.channelId,
      name: row.channelName,
      handle: row.channelHandle,
      image: row.channelImage,
    },
  }));

  const response: PaginatedResponse<VideoCardData> = {
    items,
    nextCursor: hasMore ? page[page.length - 1].createdAt.toISOString() : null,
  };

  return NextResponse.json(response);
}
