"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Sheet({ open, onClose, title, children, className }: SheetProps) {
  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 animate-[ft-fade-in_200ms_ease]"
        onClick={onClose}
      />
      {/* Sheet panel */}
      <div
        className={cn(
          "absolute inset-0 overflow-y-auto bg-ft-surface-muted",
          "animate-[ft-sheet-up_280ms_cubic-bezier(.2,.7,.2,1)]",
          className
        )}
      >
        {/* Header */}
        {title && (
          <div className="sticky top-0 z-10 flex items-center justify-between bg-ft-surface-muted/95 backdrop-blur-sm px-4 py-3 border-b border-ft-border">
            <h2 className="text-lg font-bold tracking-tight text-ft-text">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-ft-text-mute active:scale-95 transition-transform"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        {!title && (
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-muted text-ft-text-mute active:scale-95 transition-transform"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        <div className="pb-24">{children}</div>
      </div>
    </div>
  );
}
