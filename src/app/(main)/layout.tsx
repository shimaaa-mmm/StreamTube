"use client";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { useSidebarStore } from "@/store/use-sidebar-store";
import { cn } from "@/lib/utils";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { isCollapsed } = useSidebarStore();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar />
      <main
        className={cn(
          "pt-[var(--header-height)] transition-[padding] duration-200",
          "lg:pl-[var(--sidebar-width-collapsed)]",
          !isCollapsed && "lg:pl-[var(--sidebar-width)]"
        )}
      >
        <div className="mx-auto max-w-[2000px] px-4 py-4 sm:px-6">{children}</div>
      </main>
    </div>
  );
}
