"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Package,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Segmented } from "@/components/ft/segmented";
import { Pill } from "@/components/ft/pill";
import { ProgressRing } from "@/components/ft/progress-ring";
import { ConfirmDialog } from "@/components/ft/confirm-dialog";
import { Sheet } from "@/components/ft/sheet";
import { FtAvatar } from "@/components/ft/avatar";
import { showToast } from "@/components/ft/toast";
import { Button } from "@/components/ui/button";
import { OrderDetailSheet } from "./order-detail-sheet";
import { useHalls } from "@/lib/halls-context";
import type { PreSale, Customer, CrewMember, InventoryLogEntry } from "@/lib/types";
import {
  hallName,
  formatRoom,
  formatCedi,
  priceFor,
  RETAIL_PRICE,
  BASE_COST,
} from "@/lib/constants";

// ── Joined presale type ─────────────────────────────────────────────
interface LedgerEntry extends PreSale {
  customer: Pick<Customer, "id" | "name" | "phone" | "hall" | "floor" | "room" | "last_sold" | "total_bags">;
  runner: Pick<CrewMember, "name" | "initials"> | null;
}

export default function LedgerPage() {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [hallFilter, setHallFilter] = useState("all");
  const [confirmClear, setConfirmClear] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Batch tracking
  const [batches, setBatches] = useState<InventoryLogEntry[]>([]);

  const { halls } = useHalls();
  const supabase = createClient();

  // ── Fetch presales with joined data ───────────────────────────────
  const fetchEntries = useCallback(async () => {
    const [presalesRes, batchRes] = await Promise.all([
      supabase
        .from("presales")
        .select(
          "*, customer:customers!customer_id(id, name, phone, hall, floor, room, last_sold, total_bags), runner:crew!runner_id(name, initials)"
        )
        .order("queued_at", { ascending: true }),
      supabase
        .from("inventory_log")
        .select("*")
        .order("date", { ascending: true }),
    ]);

    if (presalesRes.data) {
      setEntries(
        (presalesRes.data as LedgerEntry[]).map((e) => ({
          ...e,
          customer: Array.isArray(e.customer) ? e.customer[0] : e.customer,
          runner: Array.isArray(e.runner) ? e.runner[0] ?? null : e.runner,
        }))
      );
    }
    if (batchRes.data) setBatches(batchRes.data as InventoryLogEntry[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  // ── Filtered + sorted ─────────────────────────────────────────────
  const filtered = useMemo(() => {
    return entries
      .filter(
        (e) => hallFilter === "all" || e.customer?.hall === hallFilter
      )
      .sort((a, b) => {
        // undelivered first
        if (a.delivered !== b.delivered) return a.delivered ? 1 : -1;
        return 0;
      });
  }, [entries, hallFilter]);

  // ── Stats ─────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const totalBags = entries.reduce((s, e) => s + e.bags, 0);
    const deliveredBags = entries.filter((e) => e.delivered).reduce((s, e) => s + e.bags, 0);
    const pendingBags = totalBags - deliveredBags;
    const paidBags = entries.filter((e) => e.paid).reduce((s, e) => s + e.bags, 0);
    const unpaidBags = totalBags - paidBags;
    const completedCount = entries.filter((e) => e.paid && e.delivered).length;
    return { total: entries.length, totalBags, deliveredBags, pendingBags, paidBags, unpaidBags, completedCount };
  }, [entries]);

  // ── Batch stats (progress ring: sold / total stock) ───────────────
  const batchStats = useMemo(() => {
    const totalReceived = batches.reduce((s, b) => s + b.bags, 0);
    const totalSold = batches.reduce((s, b) => s + b.sold, 0);
    const currentBatch = batches.find((b) => b.sold < b.bags) ?? null;
    return { totalReceived, totalSold, currentBatch };
  }, [batches]);

  // What the ring shows: current batch sold / current batch total
  const ringValue = batchStats.currentBatch?.sold ?? 0;
  const ringTarget = batchStats.currentBatch?.bags ?? 0;
  const ringRemaining = ringTarget - ringValue;
  const allSoldOut = batches.length > 0 && !batchStats.currentBatch;

  // Batch label = day of week the current batch was received
  const batchDayLabel = batchStats.currentBatch
    ? new Date(batchStats.currentBatch.date).toLocaleDateString("en-GB", { weekday: "long" }) + " batch"
    : allSoldOut
      ? "All sold out"
      : "No deliveries yet";

  // ── Actions ───────────────────────────────────────────────────────
  async function markDelivered(entry: LedgerEntry) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // 1. Mark presale as delivered
    await supabase
      .from("presales")
      .update({ delivered: true })
      .eq("id", entry.id);

    // 2. Decrement stock
    const { data: stockRow } = await supabase
      .from("stock")
      .select("id, on_hand")
      .eq("hall", entry.customer.hall)
      .eq("user_id", user.id)
      .maybeSingle();
    if (stockRow) {
      await supabase
        .from("stock")
        .update({ on_hand: Math.max(0, stockRow.on_hand - entry.bags) })
        .eq("id", stockRow.id);
    }

    // 3. Update customer stats
    const { data: cust } = await supabase
      .from("customers")
      .select("total_bags")
      .eq("id", entry.customer_id)
      .single();

    await supabase
      .from("customers")
      .update({
        last_sold: new Date().toISOString(),
        last_bags: entry.bags,
        total_bags: (cust?.total_bags ?? 0) + entry.bags,
      })
      .eq("id", entry.customer_id);

    // 4. Increment sold on current batch(es) in inventory_log
    let bagsToAccount = entry.bags;
    const { data: openBatches } = await supabase
      .from("inventory_log")
      .select("id, bags, sold")
      .eq("user_id", user.id)
      .eq("hall", entry.customer.hall)
      .order("date", { ascending: true });

    if (openBatches) {
      for (const batch of openBatches) {
        if (bagsToAccount <= 0) break;
        const remaining = batch.bags - batch.sold;
        if (remaining <= 0) continue;
        const apply = Math.min(remaining, bagsToAccount);
        await supabase
          .from("inventory_log")
          .update({ sold: batch.sold + apply })
          .eq("id", batch.id);
        bagsToAccount -= apply;
      }
    }

    showToast(`Delivered · ${entry.bags} bag${entry.bags > 1 ? "s" : ""} to ${entry.customer.name}`);
    fetchEntries();
  }

  async function undoDelivery(entry: LedgerEntry) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from("presales")
      .update({ delivered: false })
      .eq("id", entry.id);

    const { data: stockRow } = await supabase
      .from("stock")
      .select("id, on_hand")
      .eq("hall", entry.customer.hall)
      .eq("user_id", user.id)
      .maybeSingle();
    if (stockRow) {
      await supabase
        .from("stock")
        .update({ on_hand: stockRow.on_hand + entry.bags })
        .eq("id", stockRow.id);
    }

    const { data: cust } = await supabase
      .from("customers")
      .select("total_bags")
      .eq("id", entry.customer_id)
      .single();

    await supabase
      .from("customers")
      .update({
        total_bags: Math.max(0, (cust?.total_bags ?? 0) - entry.bags),
      })
      .eq("id", entry.customer_id);

    let bagsToRevert = entry.bags;
    const { data: soldBatches } = await supabase
      .from("inventory_log")
      .select("id, bags, sold")
      .eq("user_id", user.id)
      .eq("hall", entry.customer.hall)
      .gt("sold", 0)
      .order("date", { ascending: false });

    if (soldBatches) {
      for (const batch of soldBatches) {
        if (bagsToRevert <= 0) break;
        const revert = Math.min(batch.sold, bagsToRevert);
        await supabase
          .from("inventory_log")
          .update({ sold: batch.sold - revert })
          .eq("id", batch.id);
        bagsToRevert -= revert;
      }
    }

    showToast(`Undone · ${entry.customer.name} delivery reverted`);
    fetchEntries();
  }

  async function markPaid(entry: LedgerEntry, paid: boolean = true) {
    await supabase
      .from("presales")
      .update({ paid })
      .eq("id", entry.id);

    if (paid) {
      showToast(`Paid · ${formatCedi(entry.bags * priceFor(entry.delivery_method))} from ${entry.customer.name}`);
    }
    fetchEntries();
  }

  async function clearCompleted() {
    const completedIds = entries
      .filter((e) => e.paid && e.delivered)
      .map((e) => e.id);

    if (completedIds.length === 0) return;

    await supabase.from("presales").delete().in("id", completedIds);

    showToast(`Cleared ${completedIds.length} completed order${completedIds.length > 1 ? "s" : ""}`);
    setConfirmClear(false);
    fetchEntries();
  }

  return (
    <>
      <div className="min-h-dvh bg-ft-surface-muted pb-24">
        {/* Header — matches reference: back button + centered title */}
        <div className="flex items-center justify-between px-3 pt-3.5">
          <button
            onClick={() => window.history.back()}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ft-border bg-ft-surface text-ft-text"
          >
            <ChevronLeft className="h-[18px] w-[18px]" />
          </button>
          <div className="text-[15px] font-semibold text-ft-text">
            Pre-Sales Ledger
          </div>
          <div className="w-10" />
        </div>

        {/* Hall filter */}
        <div className="px-5 pt-3">
          <Segmented
            value={hallFilter}
            onChange={setHallFilter}
            options={[
              { value: "all", label: "All halls" },
              ...halls.map((h) => ({ value: h.id, label: h.name })),
            ]}
          />
        </div>

        {/* Hero — progress ring + batch info + stats */}
        <div className="px-5 pt-3.5">
          <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
            <div className="flex items-center gap-4">
              <ProgressRing
                value={allSoldOut ? 1 : ringValue}
                target={allSoldOut ? 1 : (ringTarget || 1)}
                size={104}
                label={allSoldOut ? "done" : "sold"}
              />
              <div className="flex-1 space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                  {batchDayLabel}
                </div>
                <div className="text-[22px] font-bold tracking-tight leading-tight text-ft-text">
                  {allSoldOut ? (
                    <>
                      Sold out
                      <br />
                      <span className="text-[15px] font-semibold text-ft-text-mute">
                        add new stock to continue
                      </span>
                    </>
                  ) : ringRemaining > 0 ? (
                    <>
                      {ringRemaining} bags
                      <br />
                      <span className="text-[15px] font-semibold text-ft-text-mute">
                        to clear batch
                      </span>
                    </>
                  ) : (
                    <>
                      No stock
                      <br />
                      <span className="text-[15px] font-semibold text-ft-text-mute">
                        add inventory to start
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Quick stats: delivered/pending/paid/unpaid */}
            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <StatPill
                label="Delivered"
                value={`${stats.deliveredBags}/${stats.totalBags}`}
                tone="success"
              />
              <StatPill
                label="Pending"
                value={`${stats.pendingBags} bags`}
                tone="warn"
              />
              <StatPill
                label="Paid"
                value={`${stats.paidBags} bags`}
                tone="success"
              />
              <StatPill
                label="Unpaid"
                value={`${stats.unpaidBags} bags`}
                tone={stats.unpaidBags > 0 ? "risk" : "neutral"}
              />
            </div>
          </div>
        </div>

        {/* Queue header */}
        <div className="flex items-center justify-between gap-2 px-5 pt-5 pb-2.5">
          <div className="min-w-0 flex-1">
            <div className="text-[19px] font-bold tracking-tight text-ft-text">
              Queued orders
            </div>
            <div className="mt-0.5 text-[13px] text-ft-text-mute">
              {filtered.length} customer{filtered.length !== 1 ? "s" : ""} ·{" "}
              {hallFilter === "all" ? "all halls" : hallName(hallFilter, halls)}
            </div>
          </div>
          <button
            onClick={() => {
              // Navigate to People tab to add orders
              window.location.href = "/people";
            }}
            className="flex h-9 items-center gap-1.5 rounded-full bg-ft-accent px-3.5 text-[13px] font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>

        {/* Clear completed strip */}
        {stats.completedCount > 0 && (
          <div className="px-5 pb-2">
            <div className="flex items-center gap-3 rounded-xl bg-ft-success-soft px-3.5 py-2.5">
              <Check className="h-[18px] w-[18px] shrink-0 text-ft-success" />
              <div className="flex-1 text-[13px] font-semibold text-ft-success">
                {stats.completedCount} order{stats.completedCount > 1 ? "s" : ""}{" "}
                delivered & paid
              </div>
              <button
                onClick={() => setConfirmClear(true)}
                className="shrink-0 rounded-full bg-ft-success px-3 py-1.5 text-[12px] font-semibold text-white"
              >
                Clear from queue
              </button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="px-5 pt-8 text-center text-sm text-ft-text-mute">
            Loading orders…
          </div>
        )}

        {/* Order list */}
        {!loading && filtered.length > 0 && (
          <div className="px-5 space-y-2.5">
            {filtered.map((entry) => {
              const completed = entry.paid && entry.delivered;

              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedOrderId(entry.id)}
                  className={cn(
                    "relative cursor-pointer overflow-hidden rounded-2xl border bg-ft-surface transition-opacity active:scale-[0.99]",
                    completed
                      ? "border-ft-border/50 opacity-60"
                      : "border-ft-border"
                  )}
                >
                  {/* Delivered left-edge accent */}
                  {entry.delivered && (
                    <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-ft-success" />
                  )}

                  <div className="flex items-center gap-3 px-4 py-3.5">
                    <FtAvatar
                      name={entry.customer?.name ?? "?"}
                      size={42}
                      tone="accent"
                    />
                    <div className="min-w-0 flex-1">
                      <div className={cn(
                        "text-[15px] font-semibold tracking-tight text-ft-text",
                        entry.delivered && "line-through decoration-ft-text-faint"
                      )}>
                        {entry.customer?.name ?? "Unknown"}
                      </div>
                      <div className="mt-0.5 text-xs text-ft-text-mute">
                        {entry.customer
                          ? `${hallName(entry.customer.hall, halls)} · ${formatRoom(entry.customer.hall, entry.customer.floor, entry.customer.room, halls)}`
                          : "—"}
                      </div>
                      {/* Badges */}
                      <div className="mt-2 flex items-center gap-1.5">
                        <Pill
                          tone={entry.paid ? "success" : "risk"}
                          icon={entry.paid ? <Check className="h-2.5 w-2.5" /> : undefined}
                        >
                          {entry.paid ? "Paid" : "Unpaid"}
                        </Pill>
                        <Pill
                          tone={entry.delivered ? "success" : "warn"}
                        >
                          {entry.delivered ? "Delivered" : "Pending"}
                        </Pill>
                        {entry.note && (
                          <span className="max-w-[70px] truncate text-[10px] italic text-ft-text-faint" title={entry.note}>
                            &ldquo;{entry.note}&rdquo;
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={cn(
                        "inline-flex min-w-[52px] items-center justify-center rounded-[10px] px-2.5 py-2 text-[15px] font-bold tabular-nums",
                        entry.delivered
                          ? "bg-ft-success-soft text-ft-success"
                          : "bg-muted text-ft-text"
                      )}>
                        {entry.bags}
                        <span className="ml-1 text-[11px] font-semibold opacity-70">
                          bag{entry.bags > 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] font-semibold tabular-nums text-ft-text-mute">
                        {formatCedi(entry.bags * priceFor(entry.delivery_method))}
                      </div>
                    </div>
                    <ChevronRight className="h-[18px] w-[18px] shrink-0 text-ft-text-faint" />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="px-5 pt-12 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted text-ft-text-mute">
              <Package className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold text-ft-text">
              No orders queued
            </p>
            <p className="mt-1 text-xs text-ft-text-mute">
              {hallFilter === "all"
                ? "Place orders from a customer\u2019s profile on the People tab."
                : `No orders for ${hallName(hallFilter, halls)}.`}
            </p>
          </div>
        )}

        {/* Lock-in CTA */}
        {!loading && stats.totalBags > 0 && (
          <div className="px-5 pt-5">
            <Button
              className="h-14 w-full gap-2 rounded-2xl bg-ft-accent text-base font-semibold hover:bg-ft-accent/90"
              onClick={() => {
                showToast(`Sunday batch locked · ${stats.totalBags} bags reserved at ${formatCedi(BASE_COST)} each`);
              }}
            >
              <Check className="h-5 w-5" />
              Lock in Sunday batch
            </Button>
            <div className="mt-2.5 text-center text-[11px] text-ft-text-faint">
              Notifies supplier · {stats.totalBags} bags reserved at{" "}
              {formatCedi(BASE_COST)} cost each
            </div>
          </div>
        )}
      </div>

      {/* Clear completed confirm */}
      {confirmClear && (
        <ConfirmDialog
          title="Clear completed?"
          message={
            <>
              Remove <b>{stats.completedCount}</b> completed order
              {stats.completedCount > 1 ? "s" : ""} from the ledger? This
              can&apos;t be undone.
            </>
          }
          confirmLabel="Clear"
          danger
          onCancel={() => setConfirmClear(false)}
          onConfirm={clearCompleted}
        />
      )}

      {/* Order detail sheet */}
      {(() => {
        const selected = selectedOrderId
          ? entries.find((e) => e.id === selectedOrderId) ?? null
          : null;

        return (
          <Sheet
            open={!!selected}
            onClose={() => setSelectedOrderId(null)}
          >
            {selected && (
              <OrderDetailSheet
                order={{
                  id: selected.id,
                  bags: selected.bags,
                  payment: selected.payment,
                  paid: selected.paid,
                  delivered: selected.delivered,
                  delivery_method: selected.delivery_method,
                  note: selected.note,
                  queued_at: selected.queued_at,
                  runner_id: selected.runner_id,
                }}
                customer={{
                  id: selected.customer.id,
                  user_id: selected.user_id,
                  name: selected.customer.name,
                  phone: selected.customer.phone,
                  hall: selected.customer.hall,
                  floor: selected.customer.floor,
                  room: selected.customer.room,
                  last_sold: selected.customer.last_sold ?? null,
                  last_bags: selected.bags,
                  total_bags: selected.customer.total_bags ?? 0,
                  joined: "",
                  created_at: "",
                }}
                runner={selected.runner}
                onBack={() => setSelectedOrderId(null)}
                onMarkDelivered={() => {
                  markDelivered(selected);
                  setSelectedOrderId(null);
                }}
                onUndoDelivered={() => {
                  undoDelivery(selected);
                  setSelectedOrderId(null);
                }}
                onMarkPaid={(paid) => {
                  markPaid(selected, paid);
                }}
              />
            )}
          </Sheet>
        );
      })()}
    </>
  );
}

// ── StatPill — matches reference design ─────────────────────────────
function StatPill({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "success" | "warn" | "risk";
}) {
  const styles = {
    neutral: { bg: "bg-muted", dot: "bg-ft-text-faint", fg: "text-ft-text" },
    success: { bg: "bg-ft-success-soft", dot: "bg-ft-success", fg: "text-ft-success" },
    warn: { bg: "bg-ft-warn-soft", dot: "bg-ft-warn", fg: "text-ft-warn" },
    risk: { bg: "bg-ft-risk-soft", dot: "bg-ft-risk", fg: "text-ft-risk" },
  };
  const s = styles[tone];

  return (
    <div className={cn("flex items-center gap-2 rounded-xl px-3 py-2", s.bg)}>
      <div className={cn("h-2 w-2 shrink-0 rounded-full", s.dot)} />
      <div className="flex-1 text-[11px] font-semibold text-ft-text-mute">
        {label}
      </div>
      <div className={cn("text-[13px] font-bold tabular-nums", s.fg)}>
        {value}
      </div>
    </div>
  );
}
