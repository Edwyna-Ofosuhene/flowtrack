"use client";

import { cn } from "@/lib/utils";

export type SegmentedOption = string | { value: string; label: string };

interface SegmentedProps {
  value: string;
  options: SegmentedOption[];
  onChange: (value: string) => void;
  className?: string;
}

export function Segmented({ value, options, onChange, className }: SegmentedProps) {
  return (
    <div className={cn("flex gap-0.5 rounded-xl bg-muted p-1", className)}>
      {options.map((opt) => {
        const v = typeof opt === "object" ? opt.value : opt;
        const label = typeof opt === "object" ? opt.label : opt;
        const active = v === value;
        return (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={cn(
              "flex-1 rounded-lg py-2 text-sm font-medium transition-all",
              active
                ? "bg-ft-surface text-ft-text shadow-sm font-semibold"
                : "text-ft-text-mute"
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
