import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { videoReactions } from "@/db/schema";
import { auth } from "@/lib/auth";

const bodySchema = z.object({ type: z.enum(["like", "dislike"]) });

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ videoId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { videoId } = await params;
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { type } = parsed.data;
  const userId = session.user.id;

  const [existing] = await db
    .select()
    .from(videoReactions)
    .where(
      and(eq(videoReactions.videoId, videoId), eq(videoReactions.userId, userId))
    )
    .limit(1);

  if (existing && existing.type === type) {
    // Clicking the same reaction again removes it (toggle off)
    await db
      .delete(videoReactions)
      .where(
        and(eq(videoReactions.videoId, videoId), eq(videoReactions.userId, userId))
      );
    return NextResponse.json({ status: "removed" });
  }

  await db
    .insert(videoReactions)
    .values({ videoId, userId, type })
    .onConflictDoUpdate({
      target: [videoReactions.videoId, videoReactions.userId],
      set: { type },
    });

  return NextResponse.json({ status: "set", type });
}
