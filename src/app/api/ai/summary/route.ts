import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { videos } from "@/db/schema";
import { auth } from "@/lib/auth";

const bodySchema = z.object({
  videoId: z.string(),
  // In a real pipeline this comes from Mux's auto-generated captions /
  // a transcription step (e.g. Whisper). For now callers can pass raw text.
  transcript: z.string().min(1).max(50_000).optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured on the server" },
      { status: 501 }
    );
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { videoId, transcript } = parsed.data;

  const [video] = await db
    .select()
    .from(videos)
    .where(eq(videos.id, videoId))
    .limit(1);

  if (!video || video.userId !== session.user.id) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  const sourceText = transcript ?? video.description ?? video.title;

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "You write concise, spoiler-free summaries of video content for viewers deciding whether to watch. 3-4 sentences, plain language.",
      },
      { role: "user", content: `Title: ${video.title}\n\nContent:\n${sourceText}` },
    ],
  });

  const summary = completion.choices[0]?.message?.content?.trim() ?? "";

  await db.update(videos).set({ aiSummary: summary }).where(eq(videos.id, videoId));

  return NextResponse.json({ summary });
}
