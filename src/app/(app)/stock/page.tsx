"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Droplets,
  AlertTriangle,
  Plus,
  Package,
  Truck,
  Users,
  Bike,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FtAvatar } from "@/components/ft/avatar";
import { Pill } from "@/components/ft/pill";
import { Sheet } from "@/components/ft/sheet";
import { ConfirmDialog } from "@/components/ft/confirm-dialog";
import { showToast } from "@/components/ft/toast";
import { AddInventorySheet } from "./add-inventory-sheet";
import { AddCrewSheet } from "./add-crew-sheet";
import { ManageHallsSheet } from "./manage-halls-sheet";
import { useHalls } from "@/lib/halls-context";
import type { Stock, InventoryLogEntry, CrewMember } from "@/lib/types";
import {
  REORDER_THRESHOLD,
  PAYOUT_RATE,
  hallName,
  formatCedi,
  daysSince,
  formatLocalDate,
} from "@/lib/constants";

// ── Crew with weekly stats ──────────────────────────────────────────
interface CrewWithStats extends CrewMember {
  weekBags: number;
  weekPayout: number;
}

// ── Monday of current week ──────────────────────────────────────────
function mondayOfWeek(): string {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const diff = day === 0 ? 6 : day - 1;
  const mon = new Date(now);
  mon.setDate(now.getDate() - diff);
  mon.setHours(0, 0, 0, 0);
  return mon.toISOString();
}

export default function StockPage() {
  const { halls } = useHalls();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [logs, setLogs] = useState<InventoryLogEntry[]>([]);
  const [crewList, setCrewList] = useState<CrewWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  // Sheet state
  const [sheetMode, setSheetMode] = useState<"add-inventory" | "add-crew" | "manage-halls" | null>(null);
  const [confirmDeleteCrew, setConfirmDeleteCrew] = useState<string | null>(null);

  const supabase = createClient();

  const fetchData = useCallback(async () => {
    const monday = mondayOfWeek();

    const [stockRes, logRes, crewRes, deliveriesRes] = await Promise.all([
      supabase.from("stock").select("*"),
      supabase
        .from("inventory_log")
        .select("*")
        .order("date", { ascending: false })
        .limit(10),
      supabase.from("crew").select("*").order("created_at", { ascending: true }),
      // Count delivered bags per runner this week
      supabase
        .from("presales")
        .select("runner_id, bags")
        .eq("delivered", true)
        .eq("delivery_method", "crew")
        .gte("queued_at", monday),
    ]);

    if (stockRes.data) setStocks(stockRes.data as Stock[]);
    if (logRes.data) setLogs(logRes.data as InventoryLogEntry[]);

    // Aggregate deliveries per runner
    const bagsByRunner: Record<string, number> = {};
    if (deliveriesRes.data) {
      for (const d of deliveriesRes.data) {
        if (d.runner_id) {
          bagsByRunner[d.runner_id] = (bagsByRunner[d.runner_id] ?? 0) + d.bags;
        }
      }
    }

    if (crewRes.data) {
      setCrewList(
        (crewRes.data as CrewMember[])
          .filter((c) => !c.is_owner)
          .map((c) => ({
            ...c,
            weekBags: bagsByRunner[c.id] ?? 0,
            weekPayout: (bagsByRunner[c.id] ?? 0) * PAYOUT_RATE,
          }))
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleSaved() {
    setSheetMode(null);
    fetchData();
  }

  async function handleDeleteCrew(id: string) {
    await supabase.from("crew").delete().eq("id", id);
    showToast("Crew member removed");
    setConfirmDeleteCrew(null);
    fetchData();
  }

  const totalPayout = crewList.reduce((s, c) => s + c.weekPayout, 0);

  const crewForDelete = confirmDeleteCrew
    ? crewList.find((c) => c.id === confirmDeleteCrew)
    : null;

  return (
    <>
      <div className="min-h-dvh bg-ft-surface-muted pb-24">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-3.5 pb-1">
          <div className="min-w-0">
            <h1 className="text-[28px] font-bold tracking-tight text-ft-text">
              Stock & Crew
            </h1>
            <p className="mt-0.5 text-[13px] text-ft-text-mute">
              {stocks.reduce((s, st) => s + st.on_hand, 0)} bags total across{" "}
              {stocks.length} hall{stocks.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSheetMode("manage-halls")}
              className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ft-border bg-ft-surface text-ft-text-mute"
              aria-label="Manage halls"
            >
              <Building2 className="h-[18px] w-[18px]" />
            </button>
            <button
              onClick={() => setSheetMode("add-inventory")}
              className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ft-accent text-white shadow-[0_4px_12px_rgba(36,86,230,0.33)]"
              aria-label="Add inventory"
            >
              <Plus className="h-[22px] w-[22px]" />
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="px-5 pt-8 text-center text-sm text-ft-text-mute">
            Loading stock data…
          </div>
        )}

        {/* Stock tiles */}
        {!loading && (
          <div className="px-5 pt-3 space-y-2.5">
            {halls.map((hall) => {
              const stock = stocks.find((s) => s.hall === hall.id);
              const onHand = stock?.on_hand ?? 0;
              const threshold = stock?.reorder_threshold ?? REORDER_THRESHOLD;
              const isLow = onHand > 0 && onHand <= threshold;
              const isOut = onHand === 0;
              const lastDel = stock?.last_delivery;

              return (
                <div
                  key={hall.id}
                  className={cn(
                    "rounded-2xl border bg-ft-surface p-4",
                    isOut
                      ? "border-ft-risk/40"
                      : isLow
                        ? "border-ft-warn/40"
                        : "border-ft-border"
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
                        isOut
                          ? "bg-ft-risk-soft text-ft-risk"
                          : isLow
                            ? "bg-ft-warn-soft text-ft-warn"
                            : "bg-ft-accent-soft text-ft-accent"
                      )}
                    >
                      <Droplets className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-bold tracking-tight text-ft-text">
                        {hall.name}
                      </div>
                      <div className="mt-0.5 text-xs text-ft-text-mute">
                        {lastDel
                          ? `Last drop ${daysSince(lastDel)}d ago`
                          : "No deliveries yet"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={cn(
                          "text-2xl font-bold tabular-nums tracking-tight",
                          isOut
                            ? "text-ft-risk"
                            : isLow
                              ? "text-ft-warn"
                              : "text-ft-text"
                        )}
                      >
                        {onHand}
                      </div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                        bags
                      </div>
                    </div>
                  </div>

                  {/* Warnings */}
                  {isOut && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-ft-risk-soft px-3 py-2 text-xs font-semibold text-ft-risk">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      Out of stock — log a delivery to restock.
                    </div>
                  )}
                  {isLow && !isOut && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-ft-warn-soft px-3 py-2 text-xs font-semibold text-ft-warn">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      Low stock — only {onHand} bag{onHand > 1 ? "s" : ""} left
                      (threshold: {threshold}).
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Recent inventory log */}
        {!loading && logs.length > 0 && (
          <>
            <div className="px-5 pt-5 pb-2">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-ft-text-mute" />
                <span className="text-[15px] font-bold tracking-tight text-ft-text">
                  Recent deliveries
                </span>
              </div>
            </div>
            <div className="px-5">
              <div className="overflow-hidden rounded-2xl border border-ft-border bg-ft-surface">
                {logs.map((log, i) => (
                  <div
                    key={log.id}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3",
                      i < logs.length - 1 && "border-b border-ft-border/50"
                    )}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-ft-text-mute">
                      <Package className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-ft-text">
                          +{log.bags} bags
                        </span>
                        <Pill tone="accent" size="sm">
                          {hallName(log.hall, halls)}
                        </Pill>
                      </div>
                      <div className="mt-0.5 text-xs text-ft-text-mute">
                        {log.source || "Unknown"} ·{" "}
                        {formatLocalDate(log.date)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-semibold tabular-nums text-ft-text">
                        {formatCedi(log.bags * log.unit_cost)}
                      </div>
                      <div className="text-[11px] tabular-nums text-ft-text-mute">
                        {formatCedi(log.unit_cost)}/bag
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── Crew section ────────────────────────────────────────── */}
        {!loading && (
          <>
            <div className="flex items-center justify-between px-5 pt-6 pb-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-ft-text-mute" />
                <span className="text-[15px] font-bold tracking-tight text-ft-text">
                  Crew
                </span>
                {crewList.length > 0 && (
                  <span className="text-[13px] text-ft-text-mute">
                    · {formatCedi(totalPayout)} this week
                  </span>
                )}
              </div>
              <button
                onClick={() => setSheetMode("add-crew")}
                className="flex h-8 items-center gap-1.5 rounded-full border border-ft-border bg-ft-surface px-3 text-[12px] font-semibold text-ft-text"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            {crewList.length === 0 ? (
              <div className="px-5">
                <div className="rounded-2xl border border-ft-border bg-ft-surface p-6 text-center">
                  <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-ft-text-mute">
                    <Bike className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-ft-text">
                    No crew members
                  </p>
                  <p className="mt-1 text-xs text-ft-text-mute">
                    Add delivery runners to track their payouts.
                  </p>
                </div>
              </div>
            ) : (
              <div className="px-5 space-y-2">
                {crewList.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3.5 rounded-2xl border border-ft-border bg-ft-surface p-4"
                  >
                    <FtAvatar name={member.name} size={44} tone="accent" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-bold tracking-tight text-ft-text">
                        {member.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-ft-text-mute">
                        <Bike className="h-3 w-3" />
                        {member.weekBags} bag{member.weekBags !== 1 ? "s" : ""}{" "}
                        this week
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-lg font-bold tabular-nums text-ft-success">
                        {formatCedi(member.weekPayout)}
                      </div>
                      <div className="text-[11px] text-ft-text-mute">
                        payout
                      </div>
                    </div>
                    <button
                      onClick={() => setConfirmDeleteCrew(member.id)}
                      className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ft-text-faint active:bg-muted"
                      aria-label={`Remove ${member.name}`}
                    >
                      ×
                    </button>
                  </div>
                ))}

                {/* Payout summary */}
                <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ft-text-mute">
                      Total crew payout
                    </span>
                    <span className="text-base font-bold tabular-nums text-ft-text">
                      {formatCedi(totalPayout)}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-ft-text-faint">
                    {formatCedi(PAYOUT_RATE)} × {crewList.reduce((s, c) => s + c.weekBags, 0)} bags
                    delivered this week (Mon–Sun)
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add inventory sheet */}
      <Sheet
        open={sheetMode === "add-inventory"}
        onClose={() => setSheetMode(null)}
        title="Add inventory"
      >
        <AddInventorySheet
          onCancel={() => setSheetMode(null)}
          onSaved={handleSaved}
        />
      </Sheet>

      {/* Add crew sheet */}
      <Sheet
        open={sheetMode === "add-crew"}
        onClose={() => setSheetMode(null)}
        title="Add crew member"
      >
        <AddCrewSheet
          onCancel={() => setSheetMode(null)}
          onSaved={handleSaved}
        />
      </Sheet>

      {/* Manage halls sheet */}
      <Sheet
        open={sheetMode === "manage-halls"}
        onClose={() => setSheetMode(null)}
        title="Manage halls"
      >
        <ManageHallsSheet
          onClose={() => {
            setSheetMode(null);
            fetchData();
          }}
        />
      </Sheet>

      {/* Delete crew confirm */}
      {crewForDelete && (
        <ConfirmDialog
          title="Remove crew member?"
          message={
            <>
              Remove <b>{crewForDelete.name}</b> from the crew? Their past
              delivery records will remain but they won&apos;t be assignable to
              new orders.
            </>
          }
          confirmLabel="Remove"
          danger
          onCancel={() => setConfirmDeleteCrew(null)}
          onConfirm={() => handleDeleteCrew(crewForDelete.id)}
        />
      )}
    </>
  );
}
