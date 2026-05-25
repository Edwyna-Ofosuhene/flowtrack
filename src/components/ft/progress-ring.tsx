"use client";

import { cn } from "@/lib/utils";

interface ProgressRingProps {
  value: number;
  target: number;
  size?: number;
  label?: string;
  className?: string;
}

export function ProgressRing({
  value,
  target,
  size = 120,
  label = "bags",
  className,
}: ProgressRingProps) {
  const r = (size - 12) / 2;
  const circumference = 2 * Math.PI * r;
  const pct = Math.min(1, value / target);

  return (
    <div className={cn("relative", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={8}
          fill="none"
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={8}
          fill="none"
          strokeLinecap="round"
          className="stroke-ft-accent transition-[stroke-dashoffset] duration-600 ease-out"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-2xl font-bold tabular-nums tracking-tight text-ft-text">
          {value}
          <span className="font-semibold text-ft-text-faint">/{target}</span>
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
          {label}
        </div>
      </div>
    </div>
  );
}
