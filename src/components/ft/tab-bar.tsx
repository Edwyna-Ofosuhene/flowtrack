"use client";

import { usePathname, useRouter } from "next/navigation";
import { Home, Droplets, Plus, Users, Truck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type NavTab = { id: string; label: string; icon: LucideIcon };
type AddTab = { id: "add"; label: ""; action: "add" };
type Tab = NavTab | AddTab;

const tabs: Tab[] = [
  { id: "/", label: "Home", icon: Home },
  { id: "/ledger", label: "Ledger", icon: Droplets },
  { id: "add", label: "", action: "add" },
  { id: "/people", label: "People", icon: Users },
  { id: "/stock", label: "Stock", icon: Truck },
];

interface TabBarProps {
  onAdd?: () => void;
}

export function TabBar({ onAdd }: TabBarProps) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div
      className={cn(
        "fixed bottom-4 left-3 right-3 z-50",
        "flex items-center justify-around rounded-[28px] p-1.5",
        "bg-white/94 dark:bg-[rgba(19,26,42,0.94)]",
        "backdrop-blur-xl backdrop-saturate-[180%]",
        "border border-ft-border",
        "shadow-[0_10px_30px_rgba(11,22,38,0.12)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
      )}
    >
      {tabs.map((tab) => {
        if ("action" in tab) {
          return (
            <button
              key="add"
              onClick={onAdd}
              className="flex h-12 w-12 -mt-5 items-center justify-center rounded-full bg-ft-accent text-white shadow-[0_6px_16px_rgba(36,86,230,0.4)] active:scale-95 transition-transform"
              aria-label="New order"
            >
              <Plus className="h-6 w-6" />
            </button>
          );
        }

        const active = pathname === tab.id;
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            onClick={() => router.push(tab.id)}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2 transition-colors",
              active ? "text-ft-accent" : "text-ft-text-mute"
            )}
          >
            <Icon className="h-[22px] w-[22px]" />
            <span className="text-[10px] font-semibold tracking-wide">
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
