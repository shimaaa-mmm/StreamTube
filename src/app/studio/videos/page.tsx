"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDeleteStudioVideo,
  useStudioVideos,
  useUpdateStudioVideo,
} from "@/hooks/use-studio-videos";
import { formatCompactNumber, formatRelativeTime } from "@/lib/utils";

const STATUS_VARIANT = {
  ready: "default",
  processing: "outline",
  uploading: "outline",
  failed: "live",
} as const;

export default function StudioVideosPage() {
  const { data, isLoading } = useStudioVideos();
  const updateVideo = useUpdateStudioVideo();
  const deleteVideo = useDeleteStudioVideo();

  const videos = data?.items ?? [];

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Content</h1>

      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && videos.length === 0 && (
        <p className="text-sm text-muted-foreground">
          You haven&apos;t uploaded any videos yet.{" "}
          <Link href="/studio/upload" className="text-primary">
            Upload your first video
          </Link>
          .
        </p>
      )}

      <div className="flex flex-col divide-y divide-border">
        {videos.map((video) => (
          <div key={video.id} className="flex items-center gap-4 py-3">
            <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
              {video.thumbnailUrl && (
                <Image src={video.thumbnailUrl} alt="" fill className="object-cover" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <Link href={`/watch/${video.id}`} className="truncate text-sm font-medium hover:underline">
                {video.title}
              </Link>
              <p className="text-xs text-muted-foreground">
                {formatRelativeTime(video.createdAt)}
              </p>
            </div>

            <Badge variant={STATUS_VARIANT[video.status]}>{video.status}</Badge>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="w-28 justify-between">
                  {video.visibility}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {(["public", "unlisted", "private"] as const).map((v) => (
                  <DropdownMenuItem
                    key={v}
                    onClick={() =>
                      updateVideo.mutate(
                        { videoId: video.id, visibility: v },
                        { onSuccess: () => toast.success(`Visibility set to ${v}`) }
                      )
                    }
                  >
                    {v}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <span className="w-20 shrink-0 text-right text-sm text-muted-foreground">
              {formatCompactNumber(video.viewCount)} views
            </span>

            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 text-destructive hover:text-destructive"
              onClick={() => {
                if (confirm(`Delete "${video.title}"? This can't be undone.`)) {
                  deleteVideo.mutate(video.id);
                }
              }}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
