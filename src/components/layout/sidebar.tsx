"use client";

import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { EXPLORE_NAV, LIBRARY_NAV, PRIMARY_NAV } from "@/lib/constants";
import { useSidebarStore } from "@/store/use-sidebar-store";
import { cn } from "@/lib/utils";

import { NavSection } from "./nav-section";

export function Sidebar() {
  const { isCollapsed, isMobileOpen, setMobileOpen } = useSidebarStore();

  return (
    <>
      {/* Desktop rail — hidden on small screens */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden overflow-y-auto border-r border-border bg-sidebar pt-[var(--header-height)] transition-[width] duration-200 lg:block",
          isCollapsed ? "w-[var(--sidebar-width-collapsed)]" : "w-[var(--sidebar-width)]"
        )}
      >
        <div className="px-2">
          <NavSection items={PRIMARY_NAV} collapsed={isCollapsed} />
          {!isCollapsed && <Separator />}
          <NavSection title="You" items={LIBRARY_NAV} collapsed={isCollapsed} />
          {!isCollapsed && (
            <>
              <Separator />
              <NavSection title="Explore" items={EXPLORE_NAV} />
            </>
          )}
        </div>
      </aside>

      {/* Mobile sheet */}
      <Sheet open={isMobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 overflow-y-auto p-0 lg:hidden">
          <SheetHeader className="border-b border-border">
            <SheetTitle>StreamTube</SheetTitle>
          </SheetHeader>
          <div className="px-2 py-2">
            <NavSection items={PRIMARY_NAV} />
            <Separator />
            <NavSection title="You" items={LIBRARY_NAV} />
            <Separator />
            <NavSection title="Explore" items={EXPLORE_NAV} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
