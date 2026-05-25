"use client";

import { cn } from "@/lib/utils";

interface BarData {
  label: string;
  bags: number;
  today?: boolean;
}

interface BarTrendProps {
  data: BarData[];
  className?: string;
}

export function BarTrend({ data, className }: BarTrendProps) {
  const max = Math.max(...data.map((d) => d.bags), 8);

  return (
    <div className={cn("flex h-14 items-end gap-1.5", className)}>
      {data.map((d, i) => {
        const h = Math.max(4, (d.bags / max) * 48);
        const empty = d.bags === 0;
        return (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <div
              className={cn(
                "w-full rounded",
                empty
                  ? "border border-dashed border-ft-border bg-muted"
                  : d.today
                    ? "bg-ft-accent"
                    : "bg-ft-accent-soft"
              )}
              style={{ height: h }}
            />
            <div
              className={cn(
                "text-[10px] font-semibold",
                d.today ? "text-ft-accent" : "text-ft-text-faint"
              )}
            >
              {d.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
