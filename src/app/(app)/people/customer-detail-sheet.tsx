"use client";

import {
  ChevronLeft,
  Pencil,
  Phone,
  MessageCircle,
  Droplets,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FtAvatar } from "@/components/ft/avatar";
import { FlameChip } from "@/components/ft/flame-chip";
import type { Customer } from "@/lib/types";
import {
  daysSince,
  riskLevel,
  formatRoom,
  hallName,
  formatCedi,
  formatLocalDate,
  RETAIL_PRICE,
} from "@/lib/constants";
import { useHalls } from "@/lib/halls-context";

interface CustomerDetailSheetProps {
  customer: Customer;
  onBack: () => void;
  onEdit: () => void;
  onSellNow: () => void;
  onPlaceOrder: () => void;
}

export function CustomerDetailSheet({
  customer,
  onBack,
  onEdit,
  onSellNow,
  onPlaceOrder,
}: CustomerDetailSheetProps) {
  const { halls } = useHalls();
  const days = customer.last_sold ? daysSince(customer.last_sold) : 0;
  const risk = customer.last_sold ? riskLevel(customer.last_sold) : "low";
  const isHigh = risk === "high" && customer.total_bags > 0;

  return (
    <div className="relative min-h-full pb-36">
      {/* Nav */}
      <div className="flex items-center justify-between px-3 pt-3.5">
        <button
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ft-border bg-ft-surface text-ft-text"
        >
          <ChevronLeft className="h-[18px] w-[18px]" />
        </button>
        <span className="text-[15px] font-semibold text-ft-text">Customer</span>
        <button
          onClick={onEdit}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ft-border bg-ft-surface text-ft-text"
        >
          <Pencil className="h-[18px] w-[18px]" />
        </button>
      </div>

      {/* Profile header */}
      <div className="flex flex-col items-center gap-2.5 px-5 pt-5 text-center">
        <FtAvatar
          name={customer.name}
          size={88}
          tone={isHigh ? "risk" : "accent"}
        />
        <div>
          <div className="text-2xl font-bold tracking-tight text-ft-text">
            {customer.name}
          </div>
          <div className="mt-1 text-sm text-ft-text-mute">
            {hallName(customer.hall, halls)} ·{" "}
            {formatRoom(customer.hall, customer.floor, customer.room, halls)} · Floor{" "}
            {customer.floor}
          </div>
        </div>
        {isHigh && (
          <div className="mt-1">
            <FlameChip days={days} size="lg" />
          </div>
        )}
      </div>

      {/* Call / WhatsApp / Edit */}
      <div className="flex gap-2.5 px-5 pt-5">
        <Button variant="outline" className="h-12 flex-1 gap-2">
          <Phone className="h-4 w-4" />
          Call
        </Button>
        <Button
          className="h-12 flex-1 gap-2 border-0 bg-[#25D366] text-white hover:bg-[#22c55e]"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </Button>
      </div>
      <div className="px-5 pt-2.5">
        <Button
          variant="outline"
          className="h-12 w-full gap-2 text-base font-semibold"
          onClick={onEdit}
        >
          <Pencil className="h-4 w-4" />
          Edit details
        </Button>
      </div>

      {/* Stats */}
      <div className="px-5 pt-4">
        <div className="flex overflow-hidden rounded-2xl border border-ft-border bg-ft-surface">
          {[
            {
              label: "Last sold",
              value: customer.total_bags > 0 ? `${days}d ago` : "—",
              sub:
                customer.last_bags > 0
                  ? `${customer.last_bags} bag${customer.last_bags > 1 ? "s" : ""}`
                  : "no sales",
            },
            {
              label: "Total bags",
              value: customer.total_bags,
              sub: "lifetime",
            },
            {
              label: "Joined",
              value: formatLocalDate(customer.joined),
              sub: "",
            },
          ].map((s, i, arr) => (
            <div key={i} className="flex flex-1 items-center">
              <div className="flex-1 px-2 py-3.5 text-center">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-ft-text-mute">
                  {s.label}
                </div>
                <div className="mt-1 text-lg font-bold tabular-nums tracking-tight text-ft-text">
                  {s.value}
                </div>
                <div className="mt-0.5 text-[11px] text-ft-text-faint">
                  {s.sub}
                </div>
              </div>
              {i < arr.length - 1 && <div className="h-full w-px bg-ft-border/50" />}
            </div>
          ))}
        </div>
      </div>

      {/* Recent activity */}
      <div className="px-5 pt-5 pb-2.5 text-[19px] font-bold tracking-tight text-ft-text">
        Recent activity
      </div>
      <div className="px-5">
        <div className="overflow-hidden rounded-2xl border border-ft-border bg-ft-surface">
          {customer.total_bags > 0 ? (
            [
              {
                label: `${customer.last_bags} bag${customer.last_bags > 1 ? "s" : ""} · Last sale`,
                date: `Day ${days} ago`,
                amount: formatCedi(customer.last_bags * RETAIL_PRICE),
              },
            ].map((r, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3.5"
              >
                <div className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-muted text-ft-accent">
                  <Droplets className="h-[18px] w-[18px]" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-ft-text">
                    {r.label}
                  </div>
                  <div className="mt-0.5 text-xs text-ft-text-mute">
                    {r.date}
                  </div>
                </div>
                <div className="text-sm font-semibold tabular-nums text-ft-text">
                  {r.amount}
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 text-center text-[13px] text-ft-text-faint">
              No sales recorded yet.
            </div>
          )}
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-ft-surface-muted from-30% to-transparent px-5 pb-8 pt-3.5">
        <div className="flex gap-2.5">
          <Button
            variant="outline"
            className="h-14 flex-1 gap-2 text-base font-semibold"
            onClick={onPlaceOrder}
          >
            <Clock className="h-5 w-5" />
            Place order
          </Button>
          <Button
            className="h-14 flex-1 gap-2 bg-ft-accent text-base font-semibold hover:bg-ft-accent/90"
            onClick={onSellNow}
          >
            <Droplets className="h-5 w-5" />
            Sell now
          </Button>
        </div>
        <div className="mt-2.5 text-center text-[11px] leading-snug text-ft-text-faint">
          <b>Sell now</b> if {customer.name.split(" ")[0]} is here ·{" "}
          <b>Place order</b> to queue for later pickup or delivery.
        </div>
      </div>
    </div>
  );
}
