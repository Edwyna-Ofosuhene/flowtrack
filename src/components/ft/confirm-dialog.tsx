"use client";

import type { ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-6 animate-[ft-fade-in_200ms_ease]"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "w-full max-w-xs rounded-[22px] border border-ft-border bg-ft-surface p-5",
          "shadow-[0_20px_48px_rgba(0,0,0,0.3)]",
          "animate-[ft-pop-in_220ms_cubic-bezier(.2,.7,.2,1)]"
        )}
      >
        <div className="mb-2.5 flex items-center gap-3">
          {danger && (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ft-risk-soft text-ft-risk">
              <Trash2 className="h-[18px] w-[18px]" />
            </div>
          )}
          <div className="text-[17px] font-bold tracking-tight text-ft-text">
            {title}
          </div>
        </div>
        <div className="mb-4 text-[13px] leading-relaxed text-ft-text-mute">
          {message}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 h-12"
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            className={cn(
              "flex-1 h-12",
              danger
                ? "bg-ft-risk hover:bg-ft-risk/90 text-white"
                : "bg-ft-accent hover:bg-ft-accent/90"
            )}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
