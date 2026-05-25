"use client";

import { useEffect, useState, useCallback } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToastState {
  label: string;
  tone?: "success" | "error";
}

let showToastFn: ((label: string, tone?: "success" | "error") => void) | null = null;

export function showToast(label: string, tone: "success" | "error" = "success") {
  showToastFn?.(label, tone);
}

export function ToastProvider() {
  const [toast, setToast] = useState<ToastState | null>(null);

  const show = useCallback((label: string, tone: "success" | "error" = "success") => {
    setToast({ label, tone });
    setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    showToastFn = show;
    return () => {
      showToastFn = null;
    };
  }, [show]);

  if (!toast) return null;

  return (
    <div
      className={cn(
        "fixed bottom-28 left-4 right-4 z-60 flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-center text-[13px] font-semibold shadow-lg",
        "animate-[ft-toast-in_260ms_cubic-bezier(.2,.7,.2,1)]",
        "bg-ft-text text-ft-surface-muted"
      )}
    >
      <Check className="h-4 w-4" />
      {toast.label}
    </div>
  );
}
