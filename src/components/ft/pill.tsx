"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type PillTone = "neutral" | "accent" | "success" | "warn" | "risk";

interface PillProps {
  children: ReactNode;
  tone?: PillTone;
  icon?: ReactNode;
  size?: "sm" | "lg";
  className?: string;
}

const toneClasses: Record<PillTone, string> = {
  neutral: "bg-muted text-muted-foreground border-ft-border",
  accent: "bg-ft-accent-soft text-ft-accent-soft-text border-transparent",
  success: "bg-ft-success-soft text-ft-success border-transparent",
  warn: "bg-ft-warn-soft text-ft-warn border-transparent",
  risk: "bg-ft-risk-soft text-ft-risk border-ft-risk-border",
};

export function Pill({ children, tone = "neutral", icon, size = "sm", className }: PillProps) {
  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border font-semibold leading-none whitespace-nowrap",
        size === "lg" ? "px-2.5 py-1.5 text-xs" : "px-2 py-1 text-[11px]",
        toneClasses[tone],
        className
      )}
    >
      {icon}
      {children}
    </div>
  );
}
