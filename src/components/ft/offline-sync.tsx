"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { replayQueue, queueSize } from "@/lib/offline-queue";
import { showToast } from "@/components/ft/toast";

/**
 * Invisible component that listens for online/offline events
 * and replays queued writes when connectivity is restored.
 */
export function OfflineSync() {
  useEffect(() => {
    async function handleOnline() {
      const pending = await queueSize();
      if (pending === 0) return;

      const supabase = createClient();
      const synced = await replayQueue(supabase);

      if (synced > 0) {
        showToast(`Synced ${synced} offline change${synced > 1 ? "s" : ""}`);
      }
    }

    window.addEventListener("online", handleOnline);

    // Also try on mount in case we came back online before component loaded
    if (navigator.onLine) {
      handleOnline();
    }

    return () => window.removeEventListener("online", handleOnline);
  }, []);

  return null;
}
