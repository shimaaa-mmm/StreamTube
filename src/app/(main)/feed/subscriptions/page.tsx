import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { subscriptions, users, videos } from "@/db/schema";
import { auth } from "@/lib/auth";
import { VideoCard } from "@/components/video/video-card";

export default async function SubscriptionsFeedPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return <p className="text-sm text-muted-foreground">Sign in to see your subscriptions.</p>;
  }

  const subscribedChannels = await db
    .select({ channelId: subscriptions.channelId })
    .from(subscriptions)
    .where(eq(subscriptions.subscriberId, session.user.id));

  const channelIds = subscribedChannels.map((s) => s.channelId);

  if (channelIds.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You haven&apos;t subscribed to any channels yet.
      </p>
    );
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
    .where(and(inArray(videos.userId, channelIds), eq(videos.visibility, "public")))
    .orderBy(desc(videos.createdAt))
    .limit(50);

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">Subscriptions</h1>
      <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {rows.map((row) => (
          <VideoCard
            key={row.id}
            video={{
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
            }}
          />
        ))}
      </div>
    </div>
  );
}
