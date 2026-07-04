export interface VideoCardData {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  duration: number;
  viewCount: number;
  createdAt: string;
  channel: {
    id: string;
    name: string | null;
    handle: string | null;
    image: string | null;
  };
}

export interface VideoDetail extends VideoCardData {
  description: string | null;
  muxPlaybackId: string | null;
  likeCount: number;
  dislikeCount: number;
  aiSummary: string | null;
  aiTags: string[] | null;
  category: { id: string; name: string; slug: string } | null;
}

export interface CommentData {
  id: string;
  content: string;
  createdAt: string;
  likeCount: number;
  parentId: string | null;
  replyCount: number;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor: string | null;
}

export interface ChannelData {
  id: string;
  name: string | null;
  handle: string | null;
  image: string | null;
  bannerImage: string | null;
  bio: string | null;
  subscriberCount: number;
  videoCount: number;
}
