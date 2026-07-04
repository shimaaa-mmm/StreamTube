import { NextRequest, NextResponse } from "next/server";
import Mux from "@mux/mux-node";
import { z } from "zod";

import { db } from "@/db";
import { videos } from "@/db/schema";
import { auth } from "@/lib/auth";

const schema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.MUX_TOKEN_ID || !process.env.MUX_TOKEN_SECRET) {
    return NextResponse.json(
      { error: "Mux credentials are not configured on the server" },
      { status: 501 }
    );
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { title, description } = parsed.data;

  const mux = new Mux({
    tokenId: process.env.MUX_TOKEN_ID,
    tokenSecret: process.env.MUX_TOKEN_SECRET,
  });

  // CORS origin lets the browser upload the file straight to Mux.
  const upload = await mux.video.uploads.create({
    cors_origin: process.env.NEXT_PUBLIC_APP_URL ?? "*",
    new_asset_settings: { playback_policy: ["public"] },
  });

  const [video] = await db
    .insert(videos)
    .values({
      userId: session.user.id,
      title,
      description,
      muxUploadId: upload.id,
      status: "uploading",
      visibility: "private",
    })
    .returning();

  return NextResponse.json({ videoId: video.id, uploadUrl: upload.url });
}
