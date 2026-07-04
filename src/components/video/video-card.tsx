import Image from "next/image";
import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatCompactNumber, formatDuration, formatRelativeTime } from "@/lib/utils";
import type { VideoCardData } from "@/types";

export function VideoCard({ video }: { video: VideoCardData }) {
  return (
    <Link href={`/watch/${video.id}`} className="group flex flex-col gap-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted">
        {video.thumbnailUrl ? (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground text-sm">
            No thumbnail
          </div>
        )}
        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
          {formatDuration(video.duration)}
        </span>
      </div>

      <div className="flex gap-3">
        <Avatar className="size-9 shrink-0">
          <AvatarImage src={video.channel.image ?? undefined} />
          <AvatarFallback>{video.channel.name?.[0]?.toUpperCase() ?? "?"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
            {video.title}
          </h3>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {video.channel.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {formatCompactNumber(video.viewCount)} views ·{" "}
            {formatRelativeTime(video.createdAt)}
          </p>
        </div>
      </div>
    </Link>
  );
}
