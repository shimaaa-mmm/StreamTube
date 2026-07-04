import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { subscriptions, users } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ handle: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { handle } = await params;
  const [channel] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.handle, handle))
    .limit(1);

  if (!channel) {
    return NextResponse.json({ error: "Channel not found" }, { status: 404 });
  }
  if (channel.id === session.user.id) {
    return NextResponse.json(
      { error: "You cannot subscribe to your own channel" },
      { status: 400 }
    );
  }

  const [existing] = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.subscriberId, session.user.id),
        eq(subscriptions.channelId, channel.id)
      )
    )
    .limit(1);

  if (existing) {
    await db
      .delete(subscriptions)
      .where(
        and(
          eq(subscriptions.subscriberId, session.user.id),
          eq(subscriptions.channelId, channel.id)
        )
      );
    return NextResponse.json({ subscribed: false });
  }

  await db
    .insert(subscriptions)
    .values({ subscriberId: session.user.id, channelId: channel.id });

  return NextResponse.json({ subscribed: true });
}
