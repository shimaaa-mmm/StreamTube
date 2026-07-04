import Link from "next/link";
import { BarChart3, LayoutDashboard, Upload, Video } from "lucide-react";

const STUDIO_NAV = [
  { label: "Dashboard", href: "/studio", icon: LayoutDashboard },
  { label: "Content", href: "/studio/videos", icon: Video },
  { label: "Analytics", href: "/studio/analytics", icon: BarChart3 },
  { label: "Upload", href: "/studio/upload", icon: Upload },
];

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-14 items-center justify-between border-b border-border px-6">
        <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
          ← Back to StreamTube
        </Link>
        <span className="text-sm font-semibold">Studio</span>
      </header>

      <div className="flex">
        <aside className="hidden w-56 shrink-0 border-r border-border p-3 sm:block">
          <nav className="flex flex-col gap-1">
            {STUDIO_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-accent"
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
