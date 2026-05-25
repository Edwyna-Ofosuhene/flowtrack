"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Hall } from "./types";

interface HallsContextValue {
  halls: Hall[];
  loading: boolean;
  refetch: () => Promise<void>;
}

const HallsContext = createContext<HallsContextValue>({
  halls: [],
  loading: true,
  refetch: async () => {},
});

export function useHalls() {
  return useContext(HallsContext);
}

export function HallsProvider({ children }: { children: ReactNode }) {
  const [halls, setHalls] = useState<Hall[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const refetch = useCallback(async () => {
    const { data } = await supabase
      .from("halls")
      .select("*")
      .order("created_at", { ascending: true });
    if (data) setHalls(data as Hall[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return (
    <HallsContext.Provider value={{ halls, loading, refetch }}>
      {children}
    </HallsContext.Provider>
  );
}
