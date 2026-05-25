"use client";

import { cn } from "@/lib/utils";
import { initials } from "@/lib/constants";

interface AvatarProps {
  name: string;
  size?: number;
  tone?: "accent" | "risk";
  className?: string;
}

export function FtAvatar({ name, size = 44, tone = "accent", className }: AvatarProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        tone === "risk"
          ? "bg-ft-risk-soft text-ft-risk"
          : "bg-ft-accent-soft text-ft-accent-soft-text",
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        letterSpacing: "0.2px",
      }}
    >
      {initials(name)}
    </div>
  );
}
