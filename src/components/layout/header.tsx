"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { Bell, Menu, Mic, Search, Upload, User, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebarStore } from "@/store/use-sidebar-store";
import { useIsMobile } from "@/hooks/use-is-mobile";

export function Header() {
  const router = useRouter();
  const { data: session } = useSession();
  const { toggleCollapsed, setMobileOpen } = useSidebarStore();
  const isMobile = useIsMobile();
  const [query, setQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/results?q=${encodeURIComponent(q)}` : "/results");
  }

  return (
    <header
      className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-border bg-background px-4"
      style={{ height: "var(--header-height)" }}
    >
      {/* Left: menu + logo */}
      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label="Toggle sidebar"
          onClick={() => {
            if (isMobile) setMobileOpen(true);
            else toggleCollapsed();
          }}
        >
          <Menu className="size-5" />
        </Button>
        <Link href="/" className="ml-2 flex items-center gap-1">
          <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Video className="size-4 fill-current" />
          </div>
          <span className="text-lg font-semibold tracking-tight">StreamTube</span>
        </Link>
      </div>

      {/* Center: search */}
      <form
        onSubmit={handleSearch}
        className="hidden w-full max-w-xl flex-1 items-center gap-2 sm:flex"
      >
        <div className="flex flex-1 items-center rounded-full border border-border focus-within:border-ring">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="h-9 rounded-l-full rounded-r-none border-none shadow-none focus-visible:ring-0"
          />
          <button
            type="submit"
            aria-label="Search"
            className="flex h-9 w-16 items-center justify-center rounded-r-full border-l border-border bg-secondary hover:bg-accent"
          >
            <Search className="size-4" />
          </button>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="hidden shrink-0 md:flex"
          aria-label="Search with voice"
        >
          <Mic className="size-4" />
        </Button>
      </form>

      {/* Right: actions */}
      <div className="flex shrink-0 items-center gap-1.5">
        <Button variant="ghost" size="icon" className="rounded-full sm:hidden" aria-label="Search">
          <Search className="size-5" />
        </Button>

        {session?.user ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="hidden rounded-full sm:flex"
              aria-label="Upload video"
              asChild
            >
              <Link href="/studio/upload">
                <Upload className="size-5" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hidden rounded-full sm:flex"
              aria-label="Notifications"
            >
              <Bell className="size-5" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="ml-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Avatar className="size-8">
                    <AvatarImage src={session.user.image ?? undefined} />
                    <AvatarFallback>
                      {session.user.name?.[0]?.toUpperCase() ?? "U"}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{session.user.name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/studio">Channel dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/feed/history">Watch history</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut()}>Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <Button variant="outline" onClick={() => signIn()} className="gap-2">
            <User className="size-4 text-primary" /> Sign in
          </Button>
        )}
      </div>
    </header>
  );
}
