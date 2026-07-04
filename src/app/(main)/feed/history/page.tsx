import { desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { users, videos, watchHistory } from "@/db/schema";
import { auth } from "@/lib/auth";
import { VideoListItem } from "@/components/video/video-list-item";

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return <p className="text-sm text-muted-foreground">Sign in to see your watch history.</p>;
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
    .from(watchHistory)
    .innerJoin(videos, eq(watchHistory.videoId, videos.id))
    .innerJoin(users, eq(videos.userId, users.id))
    .where(eq(watchHistory.userId, session.user.id))
    .orderBy(desc(watchHistory.watchedAt))
    .limit(50);

  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">No watch history yet.</p>;
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">Watch history</h1>
      <div className="flex max-w-2xl flex-col gap-4">
        {rows.map((row) => (
          <VideoListItem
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
