import { NextRequest, NextResponse } from "next/server";
import Mux from "@mux/mux-node";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { videos } from "@/db/schema";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  if (process.env.MUX_WEBHOOK_SECRET && process.env.MUX_TOKEN_ID && process.env.MUX_TOKEN_SECRET) {
    const mux = new Mux({
      tokenId: process.env.MUX_TOKEN_ID,
      tokenSecret: process.env.MUX_TOKEN_SECRET,
    });
    try {
      await mux.webhooks.verifySignature(
        rawBody,
        Object.fromEntries(req.headers) as Record<string, string>,
        process.env.MUX_WEBHOOK_SECRET
      );
    } catch {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  }

  const event = JSON.parse(rawBody);

  switch (event.type) {
    case "video.asset.ready": {
      const asset = event.data;
      const uploadId = asset.upload_id as string | undefined;
      const playbackId = asset.playback_ids?.[0]?.id as string | undefined;
      if (!uploadId) break;

      await db
        .update(videos)
        .set({
          muxAssetId: asset.id,
          muxPlaybackId: playbackId,
          duration: Math.round(asset.duration ?? 0),
          thumbnailUrl: playbackId
            ? `https://image.mux.com/${playbackId}/thumbnail.jpg`
            : null,
          status: "ready",
          visibility: "public",
          updatedAt: new Date(),
        })
        .where(eq(videos.muxUploadId, uploadId));
      break;
    }
    case "video.asset.errored": {
      const uploadId = event.data.upload_id as string | undefined;
      if (uploadId) {
        await db
          .update(videos)
          .set({ status: "failed" })
          .where(eq(videos.muxUploadId, uploadId));
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
