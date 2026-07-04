import { NextRequest, NextResponse } from "next/server";
import { and, count, eq } from "drizzle-orm";

import { db } from "@/db";
import { subscriptions, users, videos } from "@/db/schema";
import type { ChannelData } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ handle: string }> }
) {
  const { handle } = await params;

  const [channel] = await db
    .select()
    .from(users)
    .where(eq(users.handle, handle))
    .limit(1);

  if (!channel) {
    return NextResponse.json({ error: "Channel not found" }, { status: 404 });
  }

  const [{ value: subscriberCount }] = await db
    .select({ value: count() })
    .from(subscriptions)
    .where(eq(subscriptions.channelId, channel.id));

  const [{ value: videoCount }] = await db
    .select({ value: count() })
    .from(videos)
    .where(and(eq(videos.userId, channel.id), eq(videos.visibility, "public")));

  const data: ChannelData = {
    id: channel.id,
    name: channel.name,
    handle: channel.handle,
    image: channel.image,
    bannerImage: channel.bannerImage,
    bio: channel.bio,
    subscriberCount,
    videoCount,
  };

  return NextResponse.json(data);
}
