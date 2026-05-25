"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Droplets,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  Flame,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FtAvatar } from "@/components/ft/avatar";
import { FlameChip } from "@/components/ft/flame-chip";
import { Pill } from "@/components/ft/pill";
import { BarTrend } from "@/components/ft/bar-trend";
import { Sheet } from "@/components/ft/sheet";
import { OrderSheet } from "@/app/(app)/order/order-sheet";
import { signOut } from "./actions";
import type { Customer, Stock } from "@/lib/types";
import { useHalls } from "@/lib/halls-context";
import {
  daysSince,
  riskLevel,
  hallName,
  formatRoom,
  formatCedi,
  RETAIL_PRICE,
  REORDER_THRESHOLD,
} from "@/lib/constants";

// ── Helpers ─────────────────────────────────────────────────────────
function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function todayFormatted(): string {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function localDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function weekDayDates(): { label: string; dateStr: string; isToday: boolean }[] {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const mondayOffset = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - mondayOffset);
  monday.setHours(0, 0, 0, 0);

  const todayStr = localDateStr(now);

  return DAY_LABELS.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = localDateStr(d);
    return { label, dateStr, isToday: dateStr === todayStr };
  });
}

interface HomeDashboardProps {
  userEmail: string;
}

export function HomeDashboard({ userEmail }: HomeDashboardProps) {
  const { halls } = useHalls();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [presalesStats, setPresalesStats] = useState({
    total: 0,
    bags: 0,
    paid: 0,
    delivered: 0,
  });
  const [weekSales, setWeekSales] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Order sheet
  const [orderCustomer, setOrderCustomer] = useState<Customer | null>(null);

  const supabase = createClient();

  const fetchData = useCallback(async () => {
    const days = weekDayDates();
    const mondayIso = days[0].dateStr + "T00:00:00.000Z";

    const [custRes, stockRes, presalesRes, salesRes] = await Promise.all([
      supabase.from("customers").select("*"),
      supabase.from("stock").select("*"),
      supabase
        .from("presales")
        .select("bags, paid, delivered")
        .eq("delivered", false),
      // Get all customers whose last_sold is this week for the chart
      supabase
        .from("customers")
        .select("last_sold, last_bags")
        .gte("last_sold", mondayIso),
    ]);

    if (custRes.data) setCustomers(custRes.data as Customer[]);
    if (stockRes.data) setStocks(stockRes.data as Stock[]);

    if (presalesRes.data) {
      const data = presalesRes.data;
      setPresalesStats({
        total: data.length,
        bags: data.reduce((s, e) => s + e.bags, 0),
        paid: data.filter((e) => e.paid).length,
        delivered: 0,
      });
    }

    // Build weekly sales from last_sold dates
    if (salesRes.data) {
      const byDay: Record<string, number> = {};
      for (const row of salesRes.data) {
        if (row.last_sold) {
          const dayKey = localDateStr(new Date(row.last_sold));
          byDay[dayKey] = (byDay[dayKey] ?? 0) + (row.last_bags ?? 0);
        }
      }
      setWeekSales(byDay);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Derived data ──────────────────────────────────────────────────
  const totalStock = stocks.reduce((s, st) => s + st.on_hand, 0);
  const lowStockHalls = stocks.filter(
    (s) => s.on_hand <= (s.reorder_threshold ?? REORDER_THRESHOLD)
  );

  const riskCustomers = useMemo(() => {
    return customers
      .filter((c) => c.total_bags > 0 && c.last_sold)
      .sort((a, b) => {
        const da = a.last_sold ? daysSince(a.last_sold) : 0;
        const db = b.last_sold ? daysSince(b.last_sold) : 0;
        return db - da;
      })
      .filter((c) => {
        const risk = riskLevel(c.last_sold!);
        return risk === "high" || risk === "medium";
      })
      .slice(0, 10);
  }, [customers]);

  const days = weekDayDates();
  const barData = days.map((d) => ({
    label: d.label,
    bags: weekSales[d.dateStr] ?? 0,
    today: d.isToday,
  }));

  const weekTotalBags = Object.values(weekSales).reduce((s, n) => s + n, 0);

  function handleOrderComplete() {
    setOrderCustomer(null);
    fetchData();
  }

  return (
    <>
      <div className="min-h-dvh bg-ft-surface-muted pb-24">
        {/* Greeting */}
        <div className="px-5 pt-3.5 pb-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-[28px] font-bold tracking-tight text-ft-text">
                {greeting()}
              </h1>
              <p className="mt-0.5 text-[13px] text-ft-text-mute">
                {todayFormatted()}
              </p>
            </div>
            <button
              onClick={() => signOut()}
              className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ft-border bg-ft-surface text-ft-text-mute"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading && (
          <div className="px-5 pt-8 text-center text-sm text-ft-text-mute">
            Loading dashboard…
          </div>
        )}

        {!loading && (
          <>
            {/* Summary cards */}
            <div className="px-5 pt-3 space-y-2.5">
              {/* Stock card */}
              <div
                className={cn(
                  "rounded-2xl border bg-ft-surface p-4",
                  lowStockHalls.length > 0
                    ? "border-ft-warn/40"
                    : "border-ft-border"
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      lowStockHalls.length > 0
                        ? "bg-ft-warn-soft text-ft-warn"
                        : "bg-ft-accent-soft text-ft-accent"
                    )}
                  >
                    <Droplets className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                      Stock
                    </div>
                    <div className="mt-0.5 text-lg font-bold tabular-nums tracking-tight text-ft-text">
                      {totalStock} bags
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {stocks.map((s) => (
                      <div key={s.hall} className="text-center">
                        <div
                          className={cn(
                            "text-sm font-bold tabular-nums",
                            s.on_hand <= (s.reorder_threshold ?? REORDER_THRESHOLD)
                              ? "text-ft-warn"
                              : "text-ft-text"
                          )}
                        >
                          {s.on_hand}
                        </div>
                        <div className="text-[10px] text-ft-text-faint">
                          {hallName(s.hall, halls)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {lowStockHalls.length > 0 && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-ft-warn">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    {lowStockHalls
                      .map((s) => hallName(s.hall, halls))
                      .join(", ")}{" "}
                    running low
                  </div>
                )}
              </div>

              {/* Presales card */}
              <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ft-accent-soft text-ft-accent">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                      Pending orders
                    </div>
                    <div className="mt-0.5 text-lg font-bold tabular-nums tracking-tight text-ft-text">
                      {presalesStats.total} order{presalesStats.total !== 1 ? "s" : ""}{" "}
                      <span className="text-sm font-semibold text-ft-text-mute">
                        · {presalesStats.bags} bags
                      </span>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-bold tabular-nums text-ft-success">
                      {presalesStats.paid}
                    </div>
                    <div className="text-[10px] text-ft-text-faint">paid</div>
                  </div>
                </div>
              </div>

              {/* Revenue card */}
              <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ft-success-soft text-ft-success">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                      This week
                    </div>
                    <div className="mt-0.5 text-lg font-bold tabular-nums tracking-tight text-ft-text">
                      {weekTotalBags} bags sold
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold tabular-nums text-ft-success">
                      {formatCedi(weekTotalBags * RETAIL_PRICE)}
                    </div>
                    <div className="text-[10px] text-ft-text-faint">
                      revenue
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Weekly chart */}
            <div className="px-5 pt-5">
              <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
                <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                  Sales this week
                </div>
                <BarTrend data={barData} />
              </div>
            </div>

            {/* Action queue */}
            {riskCustomers.length > 0 && (
              <>
                <div className="px-5 pt-5 pb-2">
                  <div className="flex items-center gap-2">
                    <Flame
                      className="h-4 w-4 text-ft-risk"
                      fill="currentColor"
                      strokeWidth={0}
                    />
                    <span className="text-[15px] font-bold tracking-tight text-ft-text">
                      Needs attention
                    </span>
                    <span className="text-[13px] text-ft-text-mute">
                      · {riskCustomers.length}
                    </span>
                  </div>
                </div>
                <div className="px-5 space-y-2">
                  {riskCustomers.map((c) => {
                    const d = daysSince(c.last_sold!);
                    const risk = riskLevel(c.last_sold!);

                    return (
                      <div
                        key={c.id}
                        className="flex items-center gap-3 rounded-2xl border border-ft-border bg-ft-surface p-3.5"
                      >
                        <FtAvatar
                          name={c.name}
                          size={40}
                          tone={risk === "high" ? "risk" : "accent"}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[15px] font-semibold text-ft-text">
                              {c.name}
                            </span>
                            <FlameChip days={d} />
                          </div>
                          <div className="mt-0.5 text-xs text-ft-text-mute">
                            {hallName(c.hall, halls)} ·{" "}
                            {formatRoom(c.hall, c.floor, c.room, halls)}
                          </div>
                        </div>
                        <button
                          onClick={() => setOrderCustomer(c)}
                          className="flex h-9 items-center gap-1 rounded-xl bg-ft-accent px-3 text-[12px] font-semibold text-white active:scale-[0.97] transition-transform"
                        >
                          <Droplets className="h-3.5 w-3.5" />
                          Sell
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Peaceful state */}
            {riskCustomers.length === 0 && customers.length > 0 && (
              <div className="px-5 pt-8 text-center">
                <p className="text-sm font-semibold text-ft-text">
                  All caught up
                </p>
                <p className="mt-1 text-xs text-ft-text-mute">
                  No customers need attention right now.
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Quick sell sheet */}
      <Sheet
        open={!!orderCustomer}
        onClose={() => setOrderCustomer(null)}
        title="Sell now"
      >
        {orderCustomer && (
          <OrderSheet
            customer={orderCustomer}
            initialMode="sell-now"
            onClose={() => setOrderCustomer(null)}
            onComplete={handleOrderComplete}
          />
        )}
      </Sheet>
    </>
  );
}
