"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

import { cn } from "@/lib/utils";
import type { NavItem } from "@/lib/constants";

export function NavSection({
  title,
  items,
  collapsed = false,
}: {
  title?: string;
  items: NavItem[];
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const visibleItems = items.filter((item) => !item.requiresAuth || session?.user);

  if (visibleItems.length === 0) return null;

  return (
    <div className="py-2">
      {title && !collapsed && (
        <h3 className="px-3 pb-1 pt-2 text-base font-medium">{title}</h3>
      )}
      <nav className="flex flex-col gap-0.5">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href.split("?")[0];
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-4 rounded-lg px-3 py-2.5 text-sm hover:bg-sidebar-hover",
                isActive && "bg-sidebar-active font-medium",
                collapsed && "flex-col gap-1 px-1 py-3 text-center text-[10px]"
              )}
            >
              <Icon className={cn("size-5 shrink-0", collapsed && "size-6")} />
              <span className={cn(collapsed && "leading-tight")}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
