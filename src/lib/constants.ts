import type { LucideIcon } from "lucide-react";
import {
  Clapperboard,
  Clock,
  Compass,
  Film,
  Flame,
  Gamepad2,
  GraduationCap,
  Home,
  Library,
  ListVideo,
  Music2,
  Newspaper,
  ThumbsUp,
  Trophy,
  Users,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  requiresAuth?: boolean;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", href: "/", icon: Home },
  { label: "Shorts", href: "/shorts", icon: Clapperboard },
  { label: "Subscriptions", href: "/feed/subscriptions", icon: Users, requiresAuth: true },
];

export const LIBRARY_NAV: NavItem[] = [
  { label: "Library", href: "/library", icon: Library, requiresAuth: true },
  { label: "History", href: "/feed/history", icon: Clock, requiresAuth: true },
  { label: "Your videos", href: "/studio/videos", icon: Film, requiresAuth: true },
  { label: "Playlists", href: "/playlists", icon: ListVideo, requiresAuth: true },
  { label: "Liked videos", href: "/playlist/liked", icon: ThumbsUp, requiresAuth: true },
];

export const EXPLORE_NAV: NavItem[] = [
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Trending", href: "/results?category=trending", icon: Flame },
  { label: "Music", href: "/results?category=music", icon: Music2 },
  { label: "Gaming", href: "/results?category=gaming", icon: Gamepad2 },
  { label: "News", href: "/results?category=news", icon: Newspaper },
  { label: "Sports", href: "/results?category=sports", icon: Trophy },
  { label: "Learning", href: "/results?category=education", icon: GraduationCap },
];

/** Category chip row shown under the header on the home feed. */
export const CATEGORY_CHIPS = [
  "All",
  "Music",
  "Gaming",
  "News",
  "Live",
  "Education",
  "Sports",
  "Comedy",
  "Movies",
  "Technology",
  "Cooking",
  "Travel",
] as const;
