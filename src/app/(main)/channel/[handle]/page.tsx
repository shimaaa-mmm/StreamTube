"use client";

import { use } from "react";
import Image from "next/image";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoGrid } from "@/components/video/video-grid";
import { useChannel, useToggleSubscription } from "@/hooks/use-channel";
import { formatCompactNumber } from "@/lib/utils";

export default function ChannelPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = use(params);
  const { data: channel, isLoading } = useChannel(handle);
  const toggleSubscription = useToggleSubscription(handle);

  if (isLoading || !channel) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-xl sm:h-48" />
        <div className="flex items-center gap-4">
          <Skeleton className="size-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {channel.bannerImage ? (
        <div className="relative h-32 w-full overflow-hidden rounded-xl sm:h-48">
          <Image src={channel.bannerImage} alt="" fill className="object-cover" />
        </div>
      ) : (
        <div className="h-24 w-full rounded-xl bg-gradient-to-r from-primary/30 to-secondary sm:h-32" />
      )}

      <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="size-20 border-4 border-background">
            <AvatarImage src={channel.image ?? undefined} />
            <AvatarFallback className="text-2xl">
              {channel.name?.[0]?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-xl font-semibold">{channel.name}</h1>
            <p className="text-sm text-muted-foreground">
              @{channel.handle} · {formatCompactNumber(channel.subscriberCount)}{" "}
              subscribers · {channel.videoCount} videos
            </p>
            {channel.bio && (
              <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                {channel.bio}
              </p>
            )}
          </div>
        </div>

        <Button
          className="rounded-full"
          onClick={() => toggleSubscription.mutate()}
          disabled={toggleSubscription.isPending}
        >
          Subscribe
        </Button>
      </div>

      <Tabs defaultValue="videos" className="mt-6">
        <TabsList>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>
        <TabsContent value="videos">
          <VideoGrid channelHandle={handle} />
        </TabsContent>
        <TabsContent value="about">
          <p className="max-w-2xl whitespace-pre-wrap text-sm text-muted-foreground">
            {channel.bio || "This channel hasn't added a description yet."}
          </p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
