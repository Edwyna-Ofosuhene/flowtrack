"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Check,
  Droplets,
  MessageCircle,
  Package,
  Footprints,
  Bike,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ft/segmented";
import { Stepper } from "@/components/ft/stepper";
import { FtAvatar } from "@/components/ft/avatar";
import { FlameChip } from "@/components/ft/flame-chip";
import { Pill } from "@/components/ft/pill";
import { showToast } from "@/components/ft/toast";
import { useHalls } from "@/lib/halls-context";
import type { Customer, CrewMember, Stock } from "@/lib/types";
import {
  daysSince,
  riskLevel,
  formatRoom,
  hallName,
  formatCedi,
  priceFor,
  BASE_COST,
  RETAIL_PRICE,
  PICKUP_PRICE,
  PAYOUT_RATE,
} from "@/lib/constants";

interface OrderSheetProps {
  customer: Customer;
  initialMode?: "sell-now" | "place-order";
  onClose: () => void;
  onComplete: () => void;
}

export function OrderSheet({
  customer,
  initialMode = "sell-now",
  onClose,
  onComplete,
}: OrderSheetProps) {
  const { halls } = useHalls();
  const [mode, setMode] = useState(initialMode);
  const [bags, setBags] = useState(customer.last_bags || 1);
  const [delivery, setDelivery] = useState<"room" | "self" | "crew">("crew");
  const [runner, setRunner] = useState<string | null>(null);
  const [whatsappPreview, setWhatsappPreview] = useState(false);
  const [payment, setPayment] = useState<"prepaid" | "on-delivery">("prepaid");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetched data
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [hallStock, setHallStock] = useState<number>(0);

  const supabase = createClient();

  const fetchData = useCallback(async () => {
    const [crewRes, stockRes] = await Promise.all([
      supabase.from("crew").select("*").eq("is_owner", false),
      supabase
        .from("stock")
        .select("on_hand")
        .eq("hall", customer.hall)
        .maybeSingle(),
    ]);
    if (crewRes.data) {
      setCrew(crewRes.data as CrewMember[]);
      if (crewRes.data.length > 0 && !runner) {
        setRunner(crewRes.data[0].id);
      }
    }
    if (stockRes.data) setHallStock(stockRes.data.on_hand);
  }, [customer.hall]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Pricing
  const unit = priceFor(delivery);
  const subtotal = bags * unit;
  const cost = bags * BASE_COST;
  const payout = delivery === "crew" ? bags * PAYOUT_RATE : 0;
  const net = subtotal - cost - payout;
  const insufficient = mode === "sell-now" && bags > hallStock;

  const days = customer.last_sold ? daysSince(customer.last_sold) : 0;
  const risk = customer.last_sold ? riskLevel(customer.last_sold) : "low";

  // WhatsApp message
  const messagePreview = `Hey ${customer.name.split(" ")[0]}! 👋 Quick check — running low on Flow Mineral Water? I've got fresh bags in stock and ${bags === 1 ? "a bag" : `${bags} bags`} reserved for ${formatRoom(customer.hall, customer.floor, customer.room, halls)} if you want me to drop them by today.`;

  async function handleSubmit() {
    if (submitting) return;
    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSubmitting(false);
      return;
    }

    if (mode === "sell-now") {
      // 1. Update customer stats
      await supabase
        .from("customers")
        .update({
          last_sold: new Date().toISOString(),
          last_bags: bags,
          total_bags: customer.total_bags + bags,
        })
        .eq("id", customer.id);

      // 2. Decrement stock
      const { data: stockRow } = await supabase
        .from("stock")
        .select("id, on_hand")
        .eq("hall", customer.hall)
        .eq("user_id", user.id)
        .maybeSingle();
      if (stockRow) {
        await supabase
          .from("stock")
          .update({ on_hand: Math.max(0, stockRow.on_hand - bags) })
          .eq("id", stockRow.id);
      }

      // 3. Increment sold on current batch(es) in inventory_log
      let bagsToAccount = bags;
      const { data: openBatches } = await supabase
        .from("inventory_log")
        .select("id, bags, sold")
        .eq("user_id", user.id)
        .eq("hall", customer.hall)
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

      showToast(
        `Sold · ${bags} bag${bags > 1 ? "s" : ""} @ ${formatCedi(unit)} · stock −${bags} (${hallName(customer.hall, halls)})`
      );
    } else {
      // Place order → insert into presales
      const deliveryMap = {
        room: "room" as const,
        self: "self" as const,
        crew: "crew" as const,
      };

      await supabase.from("presales").insert({
        user_id: user.id,
        customer_id: customer.id,
        bags,
        payment,
        paid: payment === "prepaid",
        delivered: false,
        delivery_method: deliveryMap[delivery],
        runner_id: delivery === "crew" ? runner : null,
        note: note.trim(),
      });

      showToast(
        `Queued · ${bags} bag${bags > 1 ? "s" : ""} · ${payment === "prepaid" ? "Paid" : "Unpaid"}`
      );
    }

    setSubmitting(false);
    onComplete();
  }

  const deliveryOpts = [
    {
      key: "room" as const,
      label: "Room pickup",
      desc: `Customer collects — ${formatCedi(PICKUP_PRICE)} / bag (no delivery fee)`,
      icon: <Package className="h-5 w-5" />,
    },
    {
      key: "self" as const,
      label: "Self-delivered",
      desc: `You drop it off — ${formatCedi(RETAIL_PRICE)} / bag`,
      icon: <Footprints className="h-5 w-5" />,
    },
    {
      key: "crew" as const,
      label: "Crew delivered",
      desc: `Runner drops — ${formatCedi(RETAIL_PRICE)} / bag, ${formatCedi(PAYOUT_RATE)} payout`,
      icon: <Bike className="h-5 w-5" />,
    },
  ];

  return (
    <div className="relative min-h-full pb-40">
      {/* Mode toggle */}
      <div className="px-5 pt-2">
        <Segmented
          value={mode}
          onChange={(v) => setMode(v as "sell-now" | "place-order")}
          options={[
            { value: "sell-now", label: "Sell now" },
            { value: "place-order", label: "Place order" },
          ]}
        />
        <p className="mt-2 px-1 text-xs leading-snug text-ft-text-faint">
          {mode === "sell-now"
            ? "Customer is here. Decrements stock immediately and logs the sale."
            : "Customer ordered ahead. Queues to the Sunday ledger; stock decrements only when you mark it delivered."}
        </p>
      </div>

      {/* Customer card */}
      <div className="px-5 pt-3 pb-1.5">
        <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
          <div className="flex items-center gap-3.5">
            <FtAvatar
              name={customer.name}
              size={56}
              tone={risk === "high" ? "risk" : "accent"}
            />
            <div className="min-w-0 flex-1">
              <div className="text-lg font-bold tracking-tight text-ft-text">
                {customer.name}
              </div>
              <div className="mt-0.5 text-[13px] text-ft-text-mute">
                {hallName(customer.hall, halls)} ·{" "}
                {formatRoom(customer.hall, customer.floor, customer.room, halls)} ·
                Floor {customer.floor}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {risk === "high" && customer.total_bags > 0 && (
                  <FlameChip days={days} />
                )}
                <Pill tone="neutral">{customer.total_bags} bags lifetime</Pill>
                <Pill tone={hallStock <= 10 ? "warn" : "accent"}>
                  {hallStock} in {hallName(customer.hall, halls)}
                </Pill>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quantity */}
      <div className="px-5 pt-3.5">
        <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                Quantity
              </div>
              <div className="mt-1 text-[13px] text-ft-text-mute">
                {formatCedi(unit)} per bag ·{" "}
                <span className="font-semibold text-ft-text">
                  {formatCedi(subtotal)}
                </span>{" "}
                total
              </div>
            </div>
            <Stepper value={bags} onChange={setBags} min={1} max={9} />
          </div>
          {insufficient && (
            <div className="mt-3 rounded-lg bg-ft-warn-soft px-3 py-2 text-xs font-semibold text-ft-warn">
              Only {hallStock} bags left in {hallName(customer.hall, halls)}. Log a drop
              on the Stock tab first.
            </div>
          )}
        </div>
      </div>

      {/* Delivery method */}
      <div className="px-5 pt-3.5">
        <div className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
          {mode === "sell-now" ? "Delivery method" : "Delivery method (planned)"}
        </div>
        <div className="flex flex-col gap-2">
          {deliveryOpts.map((opt) => {
            const on = delivery === opt.key;
            return (
              <div
                key={opt.key}
                onClick={() => setDelivery(opt.key)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-2xl p-3.5 transition-colors",
                  on
                    ? "border-2 border-ft-accent bg-ft-accent-soft"
                    : "border border-ft-border bg-ft-surface"
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    on
                      ? "bg-ft-accent text-white"
                      : "bg-muted text-ft-text-mute"
                  )}
                >
                  {opt.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={cn(
                      "text-[15px] font-semibold",
                      on ? "text-ft-accent-soft-text" : "text-ft-text"
                    )}
                  >
                    {opt.label}
                  </div>
                  <div className="mt-0.5 text-xs leading-snug text-ft-text-mute">
                    {opt.desc}
                  </div>
                </div>
                <div
                  className={cn(
                    "ml-1 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full",
                    on
                      ? "bg-ft-accent text-white"
                      : "border-2 border-ft-border"
                  )}
                >
                  {on && <Check className="h-3.5 w-3.5" />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Runner picker */}
        {mode === "sell-now" && delivery === "crew" && crew.length > 0 && (
          <div className="mt-2.5 rounded-2xl border border-ft-border bg-ft-surface p-4">
            <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
              Assign runner
            </div>
            <div className="flex gap-2">
              {crew.map((r) => {
                const on = runner === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRunner(r.id)}
                    className={cn(
                      "flex flex-1 items-center gap-2.5 rounded-xl p-2.5",
                      on
                        ? "border-2 border-ft-accent bg-ft-accent-soft"
                        : "border border-ft-border bg-ft-surface"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
                        on
                          ? "bg-ft-accent text-white"
                          : "bg-muted text-ft-text-mute"
                      )}
                    >
                      {r.initials}
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-ft-text">
                        {r.name}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Place-order: payment + note */}
      {mode === "place-order" && (
        <>
          <div className="px-5 pt-3.5">
            <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
              <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                Payment
              </div>
              <div className="flex flex-col gap-2">
                <PayChoice
                  on={payment === "prepaid"}
                  onClick={() => setPayment("prepaid")}
                  title="Pay pre-order"
                  desc={`Customer pays ${formatCedi(subtotal)} now. Marked paid in ledger.`}
                  glyph="₵"
                  glyphColor="text-ft-success"
                />
                <PayChoice
                  on={payment === "on-delivery"}
                  onClick={() => setPayment("on-delivery")}
                  title="Pay on delivery"
                  desc="Marked unpaid until handoff. Collect on drop-off."
                  glyph="⏲"
                  glyphColor="text-ft-warn"
                />
              </div>
            </div>
          </div>
          <div className="px-5 pt-3.5">
            <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
              <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                Delivery note (optional)
              </Label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. drop after 6pm"
                className="h-[52px] rounded-[14px] bg-muted text-base"
              />
            </div>
          </div>
        </>
      )}

      {/* WhatsApp preview (sell-now) */}
      {mode === "sell-now" && (
        <div className="px-5 pt-3.5">
          <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-ft-text">
                  Send WhatsApp on tap
                </div>
                <div className="mt-0.5 text-xs text-ft-text-mute">
                  Auto-copies the template
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappPreview((v) => !v)}
                className={cn(
                  "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                  whatsappPreview ? "bg-ft-success" : "bg-muted"
                )}
              >
                <div
                  className={cn(
                    "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
                    whatsappPreview ? "translate-x-5" : "translate-x-0.5"
                  )}
                />
              </button>
            </div>
            {whatsappPreview && (
              <div className="relative mt-3 rounded-xl bg-[#DCF8C6] p-3 text-[13px] leading-snug text-[#0B1626]">
                {messagePreview}
                <div className="mt-1 text-right text-[10px] text-black/40">
                  9:42 AM ✓✓
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Financial summary */}
      <div className="px-5 pt-3.5">
        <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
          <div className="flex flex-col gap-2 text-sm">
            <FinRow
              label={`${bags} × ${formatCedi(unit)}`}
              value={formatCedi(subtotal)}
            />
            <FinRow
              label="Cost of goods"
              value={`− ${formatCedi(cost)}`}
              muted
            />
            {payout > 0 && (
              <FinRow
                label="Crew payout"
                value={`− ${formatCedi(payout)}`}
                muted
              />
            )}
            <div className="my-1 h-px bg-ft-border" />
            <FinRow
              label={
                mode === "sell-now" ? "Net profit" : "Projected profit"
              }
              value={formatCedi(net)}
              highlight
            />
          </div>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-ft-surface-muted from-30% to-transparent px-5 pb-8 pt-3.5">
        <Button
          disabled={insufficient || submitting}
          onClick={handleSubmit}
          className="h-14 w-full gap-2 rounded-2xl bg-ft-accent text-base font-semibold hover:bg-ft-accent/90"
        >
          {mode === "sell-now" ? (
            <>
              <Check className="h-5 w-5" />
              {submitting ? "Saving…" : `Mark as sold · ${formatCedi(subtotal)}`}
            </>
          ) : (
            <>
              <Droplets className="h-5 w-5" />
              {submitting
                ? "Saving…"
                : `Add to ledger · ${bags} bag${bags > 1 ? "s" : ""}`}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function FinRow({
  label,
  value,
  muted,
  highlight,
}: {
  label: string;
  value: string;
  muted?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span
        className={cn(
          muted
            ? "font-medium text-ft-text-mute"
            : "font-semibold text-ft-text"
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "tabular-nums",
          highlight
            ? "text-base font-bold text-ft-success"
            : muted
              ? "font-medium text-ft-text-mute"
              : "font-semibold text-ft-text"
        )}
      >
        {value}
      </span>
    </div>
  );
}

function PayChoice({
  on,
  onClick,
  title,
  desc,
  glyph,
  glyphColor,
}: {
  on: boolean;
  onClick: () => void;
  title: string;
  desc: string;
  glyph: string;
  glyphColor: string;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-[14px] p-3 transition-colors",
        on
          ? "border-2 border-ft-accent bg-ft-accent-soft"
          : "border border-ft-border"
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl font-bold",
          on ? "bg-ft-accent text-white" : cn("bg-muted", glyphColor)
        )}
      >
        {glyph}
      </div>
      <div className="flex-1">
        <div
          className={cn(
            "text-sm font-semibold",
            on ? "text-ft-accent-soft-text" : "text-ft-text"
          )}
        >
          {title}
        </div>
        <div className="mt-0.5 text-xs leading-snug text-ft-text-mute">
          {desc}
        </div>
      </div>
      <div
        className={cn(
          "ml-1 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full",
          on ? "bg-ft-accent text-white" : "border-2 border-ft-border"
        )}
      >
        {on && <Check className="h-3.5 w-3.5" />}
      </div>
    </div>
  );
}
