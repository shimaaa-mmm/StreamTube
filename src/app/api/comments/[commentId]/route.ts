import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { comments } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ commentId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { commentId } = await params;

  const deleted = await db
    .delete(comments)
    .where(and(eq(comments.id, commentId), eq(comments.userId, session.user.id)))
    .returning({ id: comments.id });

  if (deleted.length === 0) {
    return NextResponse.json(
      { error: "Comment not found or not owned by you" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}

const patchSchema = z.object({ content: z.string().min(1).max(10_000) });

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ commentId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { commentId } = await params;
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const [updated] = await db
    .update(comments)
    .set({ content: parsed.data.content, updatedAt: new Date() })
    .where(and(eq(comments.id, commentId), eq(comments.userId, session.user.id)))
    .returning();

  if (!updated) {
    return NextResponse.json(
      { error: "Comment not found or not owned by you" },
      { status: 404 }
    );
  }

  return NextResponse.json(updated);
}
