/**
 * Seeds the database with a demo user, categories, and a handful of sample
 * videos so the home feed isn't empty on first run.
 *
 * Usage: npm run db:seed
 */
import { config } from "dotenv";
config({ path: ".env.local" });import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

import { categories, users, videos } from "./schema";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local");
  }

  const sql = neon(process.env.DATABASE_URL);
  const db = drizzle(sql);

  console.log("Seeding categories…");
  const categoryNames = [
    "Music",
    "Gaming",
    "News",
    "Education",
    "Sports",
    "Comedy",
    "Technology",
    "Cooking",
    "Travel",
  ];
  const insertedCategories = await db
    .insert(categories)
    .values(
      categoryNames.map((name) => ({
        name,
        slug: name.toLowerCase(),
      }))
    )
    .onConflictDoNothing()
    .returning();

  console.log("Seeding demo user…");
  const [demoUser] = await db
    .insert(users)
    .values({
      name: "Demo Creator",
      handle: "@democreator",
      email: "demo@streamtube.dev",
      image: null,
      bio: "Just here to seed some sample content.",
    })
    .onConflictDoNothing()
    .returning();

  if (demoUser) {
    console.log("Seeding sample videos…");
    const sampleTitles = [
      "Building a YouTube clone with Next.js 16",
      "10 TypeScript tips you should know",
      "Lo-fi beats to code to (1 hour mix)",
      "How infinite scroll actually works",
      "Speedrun: setting up Drizzle ORM",
    ];

    await db.insert(videos).values(
      sampleTitles.map((title, i) => ({
        userId: demoUser.id,
        title,
        description: `Sample seed video #${i + 1} — replace with real content.`,
        thumbnailUrl: null,
        duration: 300 + i * 45,
        viewCount: Math.floor(Math.random() * 50_000),
        visibility: "public" as const,
        status: "ready" as const,
        categoryId: insertedCategories[i % insertedCategories.length]?.id,
      }))
    );
  }

  console.log("Done.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
