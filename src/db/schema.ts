import { relations } from "drizzle-orm";
import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  integer,
  boolean,
  primaryKey,
  uniqueIndex,
  index,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

/* -------------------------------------------------------------------------- */
/*  Enums                                                                      */
/* -------------------------------------------------------------------------- */

export const videoVisibilityEnum = pgEnum("video_visibility", [
  "public",
  "unlisted",
  "private",
]);

export const videoStatusEnum = pgEnum("video_status", [
  "uploading",
  "processing",
  "ready",
  "failed",
]);

export const reactionTypeEnum = pgEnum("reaction_type", ["like", "dislike"]);

/* -------------------------------------------------------------------------- */
/*  Auth.js (NextAuth) required tables                                        */
/* -------------------------------------------------------------------------- */

export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  handle: text("handle").unique(), // e.g. "@mrbeast" — public channel handle
  email: text("email").unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  bannerImage: text("banner_image"),
  bio: text("bio"),
  passwordHash: text("password_hash"), // for credentials-based sign in
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (table) => [
    primaryKey({ columns: [table.provider, table.providerAccountId] }),
  ]
);

export const sessions = pgTable("session", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_token",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.identifier, table.token] })]
);

/* -------------------------------------------------------------------------- */
/*  Videos                                                                     */
/* -------------------------------------------------------------------------- */

export const categories = pgTable("category", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull().unique(), // Music, Gaming, Education...
  slug: text("slug").notNull().unique(),
});

export const videos = pgTable(
  "video",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    // Mux (or Cloudinary) identifiers — set once upload/transcode finishes
    muxAssetId: text("mux_asset_id"),
    muxPlaybackId: text("mux_playback_id"),
    muxUploadId: text("mux_upload_id"),
    thumbnailUrl: text("thumbnail_url"),
    duration: integer("duration_seconds").default(0),
    categoryId: text("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    visibility: videoVisibilityEnum("visibility").default("private").notNull(),
    status: videoStatusEnum("status").default("uploading").notNull(),
    // AI-generated fields
    aiSummary: text("ai_summary"),
    aiTags: text("ai_tags").array(),
    viewCount: integer("view_count").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("video_user_id_idx").on(table.userId),
    index("video_category_id_idx").on(table.categoryId),
    index("video_created_at_idx").on(table.createdAt),
  ]
);

/* -------------------------------------------------------------------------- */
/*  Comments (self-referencing for nested replies)                            */
/* -------------------------------------------------------------------------- */

export const comments = pgTable(
  "comment",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    videoId: text("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: text("parent_id").references((): AnyPgColumn => comments.id, {
      onDelete: "cascade",
    }),
    content: text("content").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("comment_video_id_idx").on(table.videoId),
    index("comment_parent_id_idx").on(table.parentId),
  ]
);

/* -------------------------------------------------------------------------- */
/*  Reactions (like / dislike) — one row per user per video                   */
/* -------------------------------------------------------------------------- */

export const videoReactions = pgTable(
  "video_reaction",
  {
    videoId: text("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: reactionTypeEnum("type").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.videoId, table.userId] })]
);

export const commentReactions = pgTable(
  "comment_reaction",
  {
    commentId: text("comment_id")
      .notNull()
      .references(() => comments.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: reactionTypeEnum("type").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.commentId, table.userId] })]
);

/* -------------------------------------------------------------------------- */
/*  Subscriptions                                                             */
/* -------------------------------------------------------------------------- */

export const subscriptions = pgTable(
  "subscription",
  {
    subscriberId: text("subscriber_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    channelId: text("channel_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    notifyOnUpload: boolean("notify_on_upload").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.subscriberId, table.channelId] })]
);

/* -------------------------------------------------------------------------- */
/*  Playlists                                                                  */
/* -------------------------------------------------------------------------- */

export const playlists = pgTable("playlist", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  visibility: videoVisibilityEnum("visibility").default("private").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const playlistVideos = pgTable(
  "playlist_video",
  {
    playlistId: text("playlist_id")
      .notNull()
      .references(() => playlists.id, { onDelete: "cascade" }),
    videoId: text("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    position: integer("position").default(0).notNull(),
    addedAt: timestamp("added_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.playlistId, table.videoId] })]
);

/* -------------------------------------------------------------------------- */
/*  Watch history                                                             */
/* -------------------------------------------------------------------------- */

export const watchHistory = pgTable(
  "watch_history",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    videoId: text("video_id")
      .notNull()
      .references(() => videos.id, { onDelete: "cascade" }),
    watchedSeconds: integer("watched_seconds").default(0).notNull(),
    watchedAt: timestamp("watched_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("watch_history_user_video_idx").on(table.userId, table.videoId),
  ]
);

/* -------------------------------------------------------------------------- */
/*  Relations                                                                  */
/* -------------------------------------------------------------------------- */

export const usersRelations = relations(users, ({ many }) => ({
  videos: many(videos),
  comments: many(comments),
  subscriptions: many(subscriptions, { relationName: "subscriber" }),
  subscribers: many(subscriptions, { relationName: "channel" }),
  playlists: many(playlists),
  watchHistory: many(watchHistory),
}));

export const videosRelations = relations(videos, ({ one, many }) => ({
  user: one(users, { fields: [videos.userId], references: [users.id] }),
  category: one(categories, {
    fields: [videos.categoryId],
    references: [categories.id],
  }),
  comments: many(comments),
  reactions: many(videoReactions),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  video: one(videos, { fields: [comments.videoId], references: [videos.id] }),
  user: one(users, { fields: [comments.userId], references: [users.id] }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
    relationName: "replies",
  }),
  replies: many(comments, { relationName: "replies" }),
  reactions: many(commentReactions),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  subscriber: one(users, {
    fields: [subscriptions.subscriberId],
    references: [users.id],
    relationName: "subscriber",
  }),
  channel: one(users, {
    fields: [subscriptions.channelId],
    references: [users.id],
    relationName: "channel",
  }),
}));

export const playlistsRelations = relations(playlists, ({ one, many }) => ({
  user: one(users, { fields: [playlists.userId], references: [users.id] }),
  playlistVideos: many(playlistVideos),
}));
