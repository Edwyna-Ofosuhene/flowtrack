"use client";

import { cn } from "@/lib/utils";
import { Flame } from "lucide-react";

interface FlameChipProps {
  days: number;
  size?: "sm" | "lg";
  className?: string;
}

export function FlameChip({ days, size = "sm", className }: FlameChipProps) {
  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border border-ft-risk-border bg-ft-risk-soft font-semibold leading-none whitespace-nowrap text-ft-risk",
        size === "lg" ? "px-2.5 py-1.5 text-xs" : "px-2 py-1 text-[11px]",
        className
      )}
    >
      <Flame className={size === "lg" ? "h-3 w-3" : "h-[11px] w-[11px]"} fill="currentColor" strokeWidth={0} />
      <span>Day {days}</span>
    </div>
  );
}
