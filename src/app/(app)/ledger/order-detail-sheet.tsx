"use client";

import {
  Check,
  Clock,
  Droplets,
  MessageCircle,
  Undo2,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FtAvatar } from "@/components/ft/avatar";
import { Button } from "@/components/ui/button";
import type { Customer, CrewMember } from "@/lib/types";
import {
  hallName,
  formatRoom,
  formatCedi,
  priceFor,
  riskLevel,
  daysSince,
} from "@/lib/constants";
import { useHalls } from "@/lib/halls-context";

interface LedgerOrder {
  id: string;
  bags: number;
  payment: string;
  paid: boolean;
  delivered: boolean;
  delivery_method: string;
  note: string;
  queued_at: string;
  runner_id: string | null;
}

interface OrderDetailSheetProps {
  order: LedgerOrder;
  customer: Customer;
  runner: { name: string; initials: string } | null;
  onBack: () => void;
  onMarkDelivered: () => void;
  onUndoDelivered: () => void;
  onMarkPaid: (paid: boolean) => void;
}

export function OrderDetailSheet({
  order,
  customer,
  runner,
  onBack,
  onMarkDelivered,
  onUndoDelivered,
  onMarkPaid,
}: OrderDetailSheetProps) {
  const { halls } = useHalls();
  const unitPrice = priceFor(order.delivery_method);
  const total = order.bags * unitPrice;
  const days = customer.last_sold ? daysSince(customer.last_sold) : 0;
  const risk = customer.last_sold ? riskLevel(customer.last_sold) : "low";

  return (
    <div className="relative min-h-full pb-40">
      {/* Top bar */}
      <div className="flex items-center justify-between px-3 pt-3.5">
        <button
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ft-border bg-ft-surface text-ft-text"
        >
          <ChevronLeft className="h-[18px] w-[18px]" />
        </button>
        <div className="text-[15px] font-semibold text-ft-text">Pre-order</div>
        <div className="w-10" />
      </div>

      {/* Customer header */}
      <div className="px-5 pt-3.5 pb-1.5">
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
              {customer.phone && (
                <div className="mt-0.5 text-xs text-ft-text-faint">
                  {customer.phone}
                </div>
              )}
            </div>
            {customer.phone && (
              <a
                href={`https://wa.me/${customer.phone.replace(/\s+/g, "").replace("+", "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white"
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-[18px] w-[18px]" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Status tiles — payment + delivery */}
      <div className="grid grid-cols-2 gap-2.5 px-5 pt-3">
        <StatusTile
          label="Payment"
          value={order.paid ? "Paid" : "Unpaid"}
          desc={
            order.payment === "prepaid"
              ? "Paid pre-order"
              : "Pay on delivery"
          }
          tone={order.paid ? "success" : "risk"}
          icon={
            order.paid ? (
              <Check className="h-5 w-5" />
            ) : (
              <span className="text-xl font-bold">₵</span>
            )
          }
        />
        <StatusTile
          label="Delivery"
          value={order.delivered ? "Delivered" : "Pending"}
          desc={
            order.delivered
              ? "Closed — won't double-drop"
              : "Awaiting handoff"
          }
          tone={order.delivered ? "success" : "warn"}
          icon={
            order.delivered ? (
              <Check className="h-5 w-5" />
            ) : (
              <Clock className="h-5 w-5" />
            )
          }
        />
      </div>

      {/* Order summary */}
      <div className="px-5 pt-3.5">
        <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
          <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
            Order
          </div>
          <div className="flex items-center gap-3.5 pb-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ft-accent-soft text-ft-accent">
              <Droplets className="h-7 w-7" />
            </div>
            <div className="flex-1">
              <div className="text-2xl font-bold tracking-tight text-ft-text leading-tight">
                {order.bags}{" "}
                <span className="text-sm font-semibold text-ft-text-mute">
                  bag{order.bags > 1 ? "s" : ""} of water
                </span>
              </div>
              <div className="mt-0.5 text-[13px] text-ft-text-mute">
                {order.bags} × {formatCedi(unitPrice)} ={" "}
                <span className="font-semibold tabular-nums text-ft-text">
                  {formatCedi(total)}
                </span>
              </div>
            </div>
          </div>
          {runner && (
            <div className="mt-1 text-xs text-ft-text-mute">
              Runner: <span className="font-semibold">{runner.name}</span>
            </div>
          )}
          {order.note && (
            <div className="mt-2 rounded-xl bg-muted px-3 py-2.5 text-xs leading-snug text-ft-text-mute italic">
              <span className="not-italic text-[10px] font-semibold uppercase tracking-wider text-ft-text-faint mr-1.5">
                Note
              </span>
              &ldquo;{order.note}&rdquo;
            </div>
          )}
        </div>
      </div>

      {/* On-delivery: collect payment toggle */}
      {order.payment === "on-delivery" && !order.delivered && (
        <div className="px-5 pt-3">
          <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold",
                  order.paid
                    ? "bg-ft-success-soft text-ft-success"
                    : "bg-ft-warn-soft text-ft-warn"
                )}
              >
                ₵
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-ft-text">
                  Collected {formatCedi(total)}?
                </div>
                <div className="mt-0.5 text-xs text-ft-text-mute">
                  Flip on once cash / MoMo lands.
                </div>
              </div>
              <button
                type="button"
                onClick={() => onMarkPaid(!order.paid)}
                className={cn(
                  "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                  order.paid ? "bg-ft-success" : "bg-muted"
                )}
              >
                <div
                  className={cn(
                    "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
                    order.paid ? "translate-x-5" : "translate-x-0.5"
                  )}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky CTA */}
      <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-ft-surface-muted from-30% to-transparent px-5 pb-8 pt-3.5">
        {!order.delivered ? (
          <>
            <Button
              onClick={onMarkDelivered}
              className="h-14 w-full gap-2 rounded-2xl bg-ft-success text-base font-semibold text-white hover:bg-ft-success/90"
            >
              <Check className="h-5 w-5" />
              Mark as delivered
            </Button>
            <div className="mt-2.5 text-center text-[11px] text-ft-text-faint">
              Locks the order so you don&apos;t deliver twice.
              {order.payment === "on-delivery" && !order.paid && (
                <>
                  {" "}
                  ·{" "}
                  <span className="font-semibold text-ft-warn">
                    Reminder: collect {formatCedi(total)} first.
                  </span>
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="mb-2.5 flex items-center gap-2.5 rounded-[14px] bg-ft-success-soft px-4 py-3.5 text-sm font-semibold text-ft-success">
              <Check className="h-5 w-5" />
              <span className="flex-1">Order closed — bags handed off.</span>
            </div>
            <Button
              onClick={onUndoDelivered}
              variant="outline"
              className="h-12 w-full gap-2 rounded-2xl text-base font-semibold"
            >
              <Undo2 className="h-5 w-5" />
              Undo delivery
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function StatusTile({
  label,
  value,
  desc,
  tone,
  icon,
}: {
  label: string;
  value: string;
  desc: string;
  tone: "success" | "warn" | "risk";
  icon: React.ReactNode;
}) {
  const styles = {
    success: "bg-ft-success-soft text-ft-success",
    warn: "bg-ft-warn-soft text-ft-warn",
    risk: "bg-ft-risk-soft text-ft-risk",
  };
  const textColor = {
    success: "text-ft-success",
    warn: "text-ft-warn",
    risk: "text-ft-risk",
  };

  return (
    <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-bold uppercase tracking-widest text-ft-text-mute">
            {label}
          </div>
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-[10px]",
              styles[tone]
            )}
          >
            {icon}
          </div>
        </div>
        <div
          className={cn(
            "text-[22px] font-bold leading-none tracking-tight",
            textColor[tone]
          )}
        >
          {value}
        </div>
        <div className="text-[11px] leading-snug text-ft-text-mute">{desc}</div>
      </div>
    </div>
  );
}
