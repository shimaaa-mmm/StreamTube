import { eq } from "drizzle-orm";

import { db } from "@/db";
import { playlistVideos, playlists, users, videos } from "@/db/schema";
import { VideoListItem } from "@/components/video/video-list-item";

export default async function PlaylistPage({
  params,
}: {
  params: Promise<{ playlistId: string }>;
}) {
  const { playlistId } = await params;

  const [playlist] = await db
    .select()
    .from(playlists)
    .where(eq(playlists.id, playlistId))
    .limit(1);

  if (!playlist) {
    return <p className="text-sm text-muted-foreground">Playlist not found.</p>;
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
      position: playlistVideos.position,
    })
    .from(playlistVideos)
    .innerJoin(videos, eq(playlistVideos.videoId, videos.id))
    .innerJoin(users, eq(videos.userId, users.id))
    .where(eq(playlistVideos.playlistId, playlistId))
    .orderBy(playlistVideos.position);

  return (
    <div>
      <h1 className="text-xl font-semibold">{playlist.title}</h1>
      {playlist.description && (
        <p className="mt-1 text-sm text-muted-foreground">{playlist.description}</p>
      )}
      <p className="mt-1 text-sm text-muted-foreground">{rows.length} videos</p>

      <div className="mt-6 flex max-w-2xl flex-col gap-4">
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
