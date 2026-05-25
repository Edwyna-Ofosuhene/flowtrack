"use client";

import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
}

export function Stepper({ value, onChange, min = 1, max = 9, className }: StepperProps) {
  return (
    <div className={cn("inline-flex items-center gap-3.5", className)}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-ft-border bg-ft-surface text-ft-text disabled:text-ft-text-faint disabled:cursor-not-allowed"
      >
        <Minus className="h-5 w-5" />
      </button>
      <div className="min-w-16 text-center text-[28px] font-bold tabular-nums tracking-tight text-ft-text">
        {value}
      </div>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-ft-border bg-ft-surface text-ft-text disabled:text-ft-text-faint disabled:cursor-not-allowed"
      >
        <Plus className="h-5 w-5" />
      </button>
    </div>
  );
}
