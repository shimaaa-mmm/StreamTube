import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { videos } from "@/db/schema";
import { auth } from "@/lib/auth";

const bodySchema = z.object({
  videoId: z.string(),
  title: z.string().min(1),
  description: z.string().optional(),
});

const tagsSchema = z.object({ tags: z.array(z.string()).max(15) });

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
  const { videoId, title, description } = parsed.data;

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          'Suggest up to 10 short, lowercase, comma-topic tags (like YouTube video tags) for discoverability. Respond ONLY as JSON: {"tags": ["tag1", "tag2", ...]}',
      },
      {
        role: "user",
        content: `Title: ${title}\nDescription: ${description ?? "(none)"}`,
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  const result = tagsSchema.safeParse(JSON.parse(raw));
  const tags = result.success ? result.data.tags : [];

  const [video] = await db
    .select({ userId: videos.userId })
    .from(videos)
    .where(eq(videos.id, videoId))
    .limit(1);

  if (video?.userId === session.user.id) {
    await db.update(videos).set({ aiTags: tags }).where(eq(videos.id, videoId));
  }

  return NextResponse.json({ tags });
}
