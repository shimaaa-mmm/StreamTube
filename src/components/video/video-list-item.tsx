import Image from "next/image";
import Link from "next/link";

import { formatCompactNumber, formatDuration, formatRelativeTime } from "@/lib/utils";
import type { VideoCardData } from "@/types";

export function VideoListItem({ video }: { video: VideoCardData }) {
  return (
    <Link href={`/watch/${video.id}`} className="flex gap-2">
      <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-muted">
        {video.thumbnailUrl && (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            sizes="160px"
            className="object-cover"
          />
        )}
        <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[10px] font-medium text-white">
          {formatDuration(video.duration)}
        </span>
      </div>
      <div className="min-w-0">
        <h4 className="line-clamp-2 text-sm font-medium leading-snug">{video.title}</h4>
        <p className="mt-1 truncate text-xs text-muted-foreground">{video.channel.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {formatCompactNumber(video.viewCount)} views · {formatRelativeTime(video.createdAt)}
        </p>
      </div>
    </Link>
  );
}
