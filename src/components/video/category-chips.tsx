"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CATEGORY_CHIPS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function CategoryChips() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = searchParams.get("category") ?? "All";

  function handleSelect(chip: string) {
    if (chip === "All") {
      router.push("/");
    } else {
      router.push(`/?category=${encodeURIComponent(chip.toLowerCase())}`);
    }
  }

  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex gap-3 pb-3">
        {CATEGORY_CHIPS.map((chip) => (
          <Button
            key={chip}
            size="sm"
            variant={active.toLowerCase() === chip.toLowerCase() ? "default" : "secondary"}
            className={cn("shrink-0")}
            onClick={() => handleSelect(chip)}
          >
            {chip}
          </Button>
        ))}
      </div>
    </ScrollArea>
  );
}
