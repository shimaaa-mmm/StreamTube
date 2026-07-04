import { NextRequest, NextResponse } from "next/server";
import { and, count, desc, eq, isNull, lt } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { comments, users } from "@/db/schema";
import { auth } from "@/lib/auth";
import type { CommentData, PaginatedResponse } from "@/types";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const videoId = searchParams.get("videoId");
  const parentId = searchParams.get("parentId");
  const limit = Math.min(Number(searchParams.get("limit") ?? 20), 50);
  const cursor = searchParams.get("cursor");

  if (!videoId && !parentId) {
    return NextResponse.json(
      { error: "videoId or parentId is required" },
      { status: 400 }
    );
  }

  const conditions = videoId
    ? [eq(comments.videoId, videoId), isNull(comments.parentId)]
    : [eq(comments.parentId, parentId!)];

  if (cursor) conditions.push(lt(comments.createdAt, new Date(cursor)));

  const rows = await db
    .select({
      id: comments.id,
      content: comments.content,
      createdAt: comments.createdAt,
      parentId: comments.parentId,
      userId: users.id,
      userName: users.name,
      userImage: users.image,
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(and(...conditions))
    .orderBy(desc(comments.createdAt))
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit);

  // Reply counts fetched per-comment (fine for a moderate page size; swap for
  // a single grouped query if comment volume grows).
  const items: CommentData[] = await Promise.all(
    page.map(async (row) => {
      const [{ value: replyCount }] = await db
        .select({ value: count() })
        .from(comments)
        .where(eq(comments.parentId, row.id));

      return {
        id: row.id,
        content: row.content,
        createdAt: row.createdAt.toISOString(),
        parentId: row.parentId,
        replyCount,
        likeCount: 0, // wire up to commentReactions similarly to video likes
        user: { id: row.userId, name: row.userName, image: row.userImage },
      };
    })
  );

  const response: PaginatedResponse<CommentData> = {
    items,
    nextCursor: hasMore ? page[page.length - 1].createdAt.toISOString() : null,
  };

  return NextResponse.json(response);
}

const postSchema = z.object({
  videoId: z.string(),
  content: z.string().min(1).max(10_000),
  parentId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = postSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { videoId, content, parentId } = parsed.data;

  const [inserted] = await db
    .insert(comments)
    .values({ videoId, content, parentId, userId: session.user.id })
    .returning();

  const response: CommentData = {
    id: inserted.id,
    content: inserted.content,
    createdAt: inserted.createdAt.toISOString(),
    parentId: inserted.parentId,
    replyCount: 0,
    likeCount: 0,
    user: {
      id: session.user.id,
      name: session.user.name ?? null,
      image: session.user.image ?? null,
    },
  };

  return NextResponse.json(response, { status: 201 });
}
