"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Search, Plus, ChevronRight, Trash2, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { Segmented } from "@/components/ft/segmented";
import { FtAvatar } from "@/components/ft/avatar";
import { FlameChip } from "@/components/ft/flame-chip";
import { Pill } from "@/components/ft/pill";
import { ConfirmDialog } from "@/components/ft/confirm-dialog";
import { showToast } from "@/components/ft/toast";
import { Sheet } from "@/components/ft/sheet";
import { AddCustomerSheet } from "./add-customer-sheet";
import { CustomerDetailSheet } from "./customer-detail-sheet";
import { OrderSheet } from "@/app/(app)/order/order-sheet";
import type { Customer } from "@/lib/types";
import { daysSince, riskLevel, formatRoom, hallName } from "@/lib/constants";
import { useHalls } from "@/lib/halls-context";

export default function PeoplePage() {
  const { halls } = useHalls();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [hallFilter, setHallFilter] = useState("all");
  const [manage, setManage] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Sheet state
  const [sheetMode, setSheetMode] = useState<
    | { kind: "add" }
    | { kind: "edit"; id: string }
    | { kind: "detail"; id: string }
    | null
  >(null);

  // Order sheet state
  const [orderSheet, setOrderSheet] = useState<{
    customerId: string;
    mode: "sell-now" | "place-order";
  } | null>(null);

  const supabase = createClient();

  const fetchCustomers = useCallback(async () => {
    const { data } = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setCustomers(data as Customer[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // Filter + sort
  const filtered = useMemo(() => {
    return customers
      .filter((x) => hallFilter === "all" || x.hall === hallFilter)
      .filter(
        (x) =>
          x.name.toLowerCase().includes(q.toLowerCase()) ||
          formatRoom(x.hall, x.floor, x.room, halls)
            .toLowerCase()
            .includes(q.toLowerCase())
      )
      .sort((a, b) => {
        const da = a.last_sold ? daysSince(a.last_sold) : 999;
        const db = b.last_sold ? daysSince(b.last_sold) : 999;
        return db - da;
      });
  }, [customers, hallFilter, q, halls]);

  // Group by hall when "all" is selected
  const groups = useMemo(() => {
    if (hallFilter !== "all") return [[hallFilter, filtered] as const];
    const grouped: Record<string, Customer[]> = {};
    for (const c of filtered) {
      (grouped[c.hall] ??= []).push(c);
    }
    return Object.entries(grouped) as [string, Customer[]][];
  }, [filtered, hallFilter]);

  const highRiskTotal = customers.filter(
    (x) => x.total_bags > 0 && x.last_sold && riskLevel(x.last_sold) === "high"
  ).length;

  // Delete handler
  async function handleDelete(id: string) {
    const { error } = await supabase.from("customers").delete().eq("id", id);
    if (!error) {
      setCustomers((prev) => prev.filter((x) => x.id !== id));
      showToast("Customer removed from database");
    }
    setConfirmDelete(null);
  }

  // After save in add/edit sheet
  function handleSaved() {
    setSheetMode(null);
    fetchCustomers();
  }

  const custForDelete = confirmDelete
    ? customers.find((x) => x.id === confirmDelete)
    : null;
  const custForDetail = sheetMode?.kind === "detail"
    ? customers.find((x) => x.id === sheetMode.id)
    : null;
  const custForEdit = sheetMode?.kind === "edit"
    ? customers.find((x) => x.id === sheetMode.id)
    : null;
  const custForOrder = orderSheet
    ? customers.find((x) => x.id === orderSheet.customerId)
    : null;

  function handleOrderComplete() {
    setOrderSheet(null);
    setSheetMode(null);
    fetchCustomers();
  }

  return (
    <>
      <div className="min-h-dvh bg-ft-surface-muted pb-24">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-3.5 pb-1">
          <div className="min-w-0">
            <h1 className="text-[28px] font-bold tracking-tight text-ft-text">
              People
            </h1>
            <p className="mt-0.5 text-[13px] text-ft-text-mute">
              {customers.length} saved
              {highRiskTotal > 0 && (
                <>
                  {" "}
                  ·{" "}
                  <span className="font-semibold text-ft-risk">
                    {highRiskTotal} alert
                  </span>
                </>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setManage((m) => !m)}
              className={cn(
                "h-9 rounded-full px-3 text-[13px] font-semibold transition-colors",
                manage
                  ? "bg-ft-accent text-white"
                  : "border border-ft-border bg-ft-surface text-ft-text"
              )}
            >
              {manage ? "Done" : "Manage"}
            </button>
            <button
              onClick={() => setSheetMode({ kind: "add" })}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-ft-accent text-white shadow-[0_4px_12px_rgba(36,86,230,0.33)]"
              aria-label="Add customer"
            >
              <Plus className="h-[22px] w-[22px]" />
            </button>
          </div>
        </div>

        {/* Admin warning */}
        {manage && (
          <div className="px-5 pt-2.5">
            <div className="flex items-center gap-2 rounded-xl bg-ft-risk-soft p-2.5 text-xs font-medium leading-snug text-ft-risk">
              <Flame className="h-3.5 w-3.5 shrink-0" fill="currentColor" strokeWidth={0} />
              <div>
                <b>Admin mode.</b> Tap a customer&apos;s trash icon to remove
                them from the database. Sales history will be lost.
              </div>
            </div>
          </div>
        )}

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

        {/* Search */}
        <div className="px-5 pt-3 pb-1.5">
          <div className="flex h-11 items-center gap-2 rounded-[14px] border border-ft-border bg-ft-surface px-3.5">
            <Search className="h-[18px] w-[18px] text-ft-text-mute" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name or room…"
              className="flex-1 border-0 bg-transparent text-[15px] text-ft-text outline-none placeholder:text-ft-text-faint"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="px-5 pt-8 text-center text-sm text-ft-text-mute">
            Loading customers…
          </div>
        )}

        {/* Groups */}
        {!loading &&
          groups.map(([hallId, list]) => (
            <div key={hallId} className="px-5 pt-3">
              <div className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-ft-text-mute">
                {hallName(hallId, halls)} · {list.length}
              </div>
              <div className="overflow-hidden rounded-2xl border border-ft-border bg-ft-surface">
                {list.length === 0 ? (
                  <div className="p-3.5 text-center text-[13px] text-ft-text-faint">
                    No customers match.
                  </div>
                ) : (
                  list.map((x, i) => {
                    const days = x.last_sold ? daysSince(x.last_sold) : 0;
                    const risk = x.last_sold ? riskLevel(x.last_sold) : "low";
                    const isHigh = risk === "high" && x.total_bags > 0;
                    const isNew = x.total_bags === 0;

                    return (
                      <div
                        key={x.id}
                        onClick={() =>
                          !manage &&
                          setSheetMode({ kind: "detail", id: x.id })
                        }
                        className={cn(
                          "flex items-center gap-3 px-4 py-3.5",
                          !manage && "cursor-pointer active:bg-muted/50",
                          i < list.length - 1 && "border-b border-ft-border/50"
                        )}
                      >
                        <FtAvatar
                          name={x.name}
                          size={40}
                          tone={isHigh ? "risk" : "accent"}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[15px] font-semibold text-ft-text">
                              {x.name}
                            </span>
                            {isNew && (
                              <Pill tone="accent" size="sm">
                                NEW
                              </Pill>
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-xs text-ft-text-mute">
                            {formatRoom(x.hall, x.floor, x.room, halls)}
                            {x.total_bags > 0 && <> · Day {days}</>}
                            {x.total_bags === 0 && <> · awaiting first sale</>}
                          </div>
                        </div>
                        {!manage && isHigh && <FlameChip days={days} />}
                        {manage ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDelete(x.id);
                            }}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ft-risk-soft text-ft-risk"
                            aria-label={`Delete ${x.name}`}
                          >
                            <Trash2 className="h-[18px] w-[18px]" />
                          </button>
                        ) : (
                          <ChevronRight className="ml-1 h-[18px] w-[18px] shrink-0 text-ft-text-faint" />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ))}

        {/* Empty state */}
        {!loading && customers.length === 0 && (
          <div className="px-5 pt-12 text-center">
            <p className="text-sm text-ft-text-mute">No customers yet.</p>
            <button
              onClick={() => setSheetMode({ kind: "add" })}
              className="mt-3 text-sm font-semibold text-ft-accent"
            >
              Add your first customer
            </button>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {custForDelete && (
        <ConfirmDialog
          title="Delete customer?"
          message={
            <>
              Remove <b>{custForDelete.name}</b> from the database? Their sales
              history and pending orders will be lost. This can&apos;t be undone.
            </>
          }
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => handleDelete(custForDelete.id)}
        />
      )}

      {/* Add/Edit sheet */}
      <Sheet
        open={sheetMode?.kind === "add" || sheetMode?.kind === "edit"}
        onClose={() => setSheetMode(null)}
        title={sheetMode?.kind === "edit" ? "Edit customer" : "New customer"}
      >
        <AddCustomerSheet
          initial={custForEdit ?? null}
          existingCustomers={customers}
          onCancel={() => setSheetMode(null)}
          onSaved={handleSaved}
        />
      </Sheet>

      {/* Detail sheet */}
      <Sheet
        open={sheetMode?.kind === "detail"}
        onClose={() => setSheetMode(null)}
      >
        {custForDetail && (
          <CustomerDetailSheet
            customer={custForDetail}
            onBack={() => setSheetMode(null)}
            onEdit={() => setSheetMode({ kind: "edit", id: custForDetail.id })}
            onSellNow={() =>
              setOrderSheet({ customerId: custForDetail.id, mode: "sell-now" })
            }
            onPlaceOrder={() =>
              setOrderSheet({
                customerId: custForDetail.id,
                mode: "place-order",
              })
            }
          />
        )}
      </Sheet>

      {/* Order sheet */}
      <Sheet
        open={!!orderSheet}
        onClose={() => setOrderSheet(null)}
        title={orderSheet?.mode === "sell-now" ? "Sell now" : "Place order"}
      >
        {custForOrder && orderSheet && (
          <OrderSheet
            customer={custForOrder}
            initialMode={orderSheet.mode}
            onClose={() => setOrderSheet(null)}
            onComplete={handleOrderComplete}
          />
        )}
      </Sheet>
    </>
  );
}
