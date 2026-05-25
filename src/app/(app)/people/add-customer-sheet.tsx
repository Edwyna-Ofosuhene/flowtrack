"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Phone, Package, Footprints, Bike, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ft/segmented";
import { Stepper } from "@/components/ft/stepper";
import { FtAvatar } from "@/components/ft/avatar";
import { showToast } from "@/components/ft/toast";
import { useHalls } from "@/lib/halls-context";
import { RoomMap } from "./room-map";
import type { Customer } from "@/lib/types";
import { RETAIL_PRICE, PICKUP_PRICE, PAYOUT_RATE, formatCedi, hallName, formatRoom, getHall } from "@/lib/constants";

interface AddCustomerSheetProps {
  initial: Customer | null;
  existingCustomers: Customer[];
  onCancel: () => void;
  onSaved: () => void;
}

export function AddCustomerSheet({
  initial,
  existingCustomers,
  onCancel,
  onSaved,
}: AddCustomerSheetProps) {
  const { halls } = useHalls();
  const isEdit = !!initial;

  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "+233 ");
  const [hall, setHall] = useState(initial?.hall ?? (halls[0]?.id ?? ""));
  const [floor, setFloor] = useState(initial?.floor ?? 1);
  const [room, setRoom] = useState(initial?.room ?? "");

  // Inline order (new customers only)
  const [includeOrder, setIncludeOrder] = useState(!isEdit);
  const [bags, setBags] = useState(1);
  const [delivery, setDelivery] = useState<"room" | "self" | "crew">("room");
  const [payment, setPayment] = useState<"preorder" | "on-delivery">("preorder");
  const [note, setNote] = useState("");

  const [saving, setSaving] = useState(false);

  const hallDef = getHall(hall, halls);
  const hallFloors = hallDef?.floors ?? 4;
  const roomsPerFloor = hallDef?.rooms_per_floor ?? 0;
  const canSave = name.trim().length > 1 && phone.trim().length > 6 && room.trim().length > 0 && hall;
  const unitPrice = delivery === "room" ? PICKUP_PRICE : RETAIL_PRICE;
  const subtotal = bags * unitPrice;

  async function handleSave() {
    if (!canSave || saving) return;
    setSaving(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      return;
    }

    if (isEdit && initial) {
      const { error } = await supabase
        .from("customers")
        .update({
          name: name.trim(),
          phone: phone.trim(),
          hall,
          floor,
          room: room.trim(),
        })
        .eq("id", initial.id);

      if (error) {
        showToast("Failed to save: " + error.message, "error");
        setSaving(false);
        return;
      }
      showToast("Customer updated");
    } else {
      const { data: newCust, error } = await supabase
        .from("customers")
        .insert({
          user_id: user.id,
          name: name.trim(),
          phone: phone.trim(),
          hall,
          floor,
          room: room.trim(),
        })
        .select("id")
        .single();

      if (error || !newCust) {
        showToast("Failed to save: " + (error?.message ?? "Unknown error"), "error");
        setSaving(false);
        return;
      }

      // If inline order is enabled, create the presale
      if (includeOrder && bags > 0) {
        const paymentMap = { preorder: "prepaid" as const, "on-delivery": "on-delivery" as const };
        const { error: orderError } = await supabase.from("presales").insert({
          user_id: user.id,
          customer_id: newCust.id,
          bags,
          payment: paymentMap[payment],
          paid: payment === "preorder",
          delivered: false,
          delivery_method: delivery,
          note: note.trim(),
        });

        if (orderError) {
          showToast("Customer saved but order failed: " + orderError.message, "error");
          setSaving(false);
          onSaved();
          return;
        }

        showToast(`Queued · ${bags} bag${bags > 1 ? "s" : ""} · ${payment === "preorder" ? "Paid" : "Unpaid"}`);
      } else {
        showToast(`Customer saved · ${hallName(hall, halls)}`);
      }
    }

    onSaved();
  }

  return (
    <div className="relative min-h-full pb-36">
      {/* Avatar preview */}
      <div className="flex justify-center px-5 pt-3.5 pb-1.5">
        <FtAvatar name={name || "··"} size={80} />
      </div>

      <div className="flex flex-col gap-3.5 px-5 pt-2">
        {/* Section: Customer details */}
        <SectionLabel>Customer details</SectionLabel>
        <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                Full name
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ama Boateng"
                className="h-[52px] rounded-[14px] bg-muted text-base"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                Phone
              </Label>
              <div className="flex h-[52px] items-center gap-2 rounded-[14px] border border-input bg-muted px-4">
                <Phone className="h-4 w-4 text-ft-text-mute" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+233 24 ..."
                  className="flex-1 border-0 bg-transparent text-base text-ft-text outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Hall + Floor */}
        <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
          <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
            Hall
          </div>
          {halls.length > 0 && (
            <Segmented
              value={hall}
              onChange={(v) => {
                setHall(v);
                setFloor(1);
                setRoom("");
              }}
              options={halls.map((h) => ({ value: h.id, label: h.name }))}
            />
          )}
          <div className="mb-2.5 mt-4 text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
            Floor
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: hallFloors }, (_, i) => i + 1).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setFloor(f);
                    setRoom("");
                  }}
                  className={cn(
                    "flex-1 min-w-[60px] h-11 rounded-xl font-semibold text-sm transition-colors",
                    floor === f
                      ? "bg-ft-accent text-white"
                      : "border border-ft-border bg-muted text-ft-text"
                  )}
                >
                  Floor {f}
                </button>
              )
            )}
          </div>
        </div>

        {/* Room selection */}
        <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
              Room · Floor {floor}
            </div>
            {room.trim() && (
              <div className="text-[13px] font-bold tabular-nums text-ft-accent">
                {formatRoom(hall, floor, room.trim(), halls)}
              </div>
            )}
          </div>
          {roomsPerFloor === 0 ? (
            <div className="flex flex-col gap-1.5">
              <Label className="text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                Room number
              </Label>
              <Input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. 16O, 30M, 205"
                className="h-[52px] rounded-[14px] bg-muted text-base"
              />
            </div>
          ) : (
            <RoomMap
              hall={hall}
              floor={floor}
              roomsPerFloor={roomsPerFloor}
              selectedRoom={room}
              onSelect={setRoom}
              existingCustomers={existingCustomers}
            />
          )}
        </div>

        {/* Inline order (new only) */}
        {!isEdit && (
          <>
            <div className="flex items-center justify-between px-1 pt-1.5">
              <SectionLabel noMargin>Add an order</SectionLabel>
              <button
                type="button"
                onClick={() => setIncludeOrder((v) => !v)}
                className={cn(
                  "relative h-7 w-12 rounded-full transition-colors",
                  includeOrder ? "bg-ft-accent" : "bg-muted"
                )}
              >
                <div
                  className={cn(
                    "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
                    includeOrder ? "translate-x-5" : "translate-x-0.5"
                  )}
                />
              </button>
            </div>

            {includeOrder && (
              <>
                {/* Bags */}
                <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-ft-text">
                        Bags ordered
                      </div>
                      <div className="mt-1 text-xs text-ft-text-mute">
                        {formatCedi(unitPrice)} per bag ·{" "}
                        {formatCedi(subtotal)} total
                      </div>
                    </div>
                    <Stepper value={bags} onChange={setBags} min={1} max={9} />
                  </div>
                </div>

                {/* Delivery type */}
                <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
                  <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                    Delivery type
                  </div>
                  <div className="flex flex-col gap-2">
                    {([
                      {
                        key: "room" as const,
                        label: "Room pickup",
                        desc: `Customer picks up — ${formatCedi(PICKUP_PRICE)} / bag (no delivery fee)`,
                        icon: <Package className="h-5 w-5" />,
                      },
                      {
                        key: "self" as const,
                        label: "Self-delivered",
                        desc: `You deliver — ${formatCedi(RETAIL_PRICE)} / bag (incl. GHS 2.00 delivery fee)`,
                        icon: <Footprints className="h-5 w-5" />,
                      },
                      {
                        key: "crew" as const,
                        label: "Crew delivered",
                        desc: `Runner delivers — ${formatCedi(RETAIL_PRICE)} / bag, ${formatCedi(PAYOUT_RATE)} runner payout`,
                        icon: <Bike className="h-5 w-5" />,
                      },
                    ]).map((opt) => {
                      const on = delivery === opt.key;
                      return (
                        <div
                          key={opt.key}
                          onClick={() => setDelivery(opt.key)}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-[14px] p-3 transition-colors",
                            on
                              ? "border-2 border-ft-accent bg-ft-accent-soft"
                              : "border border-ft-border"
                          )}
                        >
                          <div
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                              on ? "bg-ft-accent text-white" : "bg-muted text-ft-text-mute"
                            )}
                          >
                            {opt.icon}
                          </div>
                          <div className="flex-1">
                            <div className={cn("text-sm font-semibold", on ? "text-ft-accent-soft-text" : "text-ft-text")}>
                              {opt.label}
                            </div>
                            <div className="mt-0.5 text-xs leading-snug text-ft-text-mute">
                              {opt.desc}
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
                    })}
                  </div>
                </div>

                {/* Payment */}
                <div className="rounded-2xl border border-ft-border bg-ft-surface p-4">
                  <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
                    Payment
                  </div>
                  <div className="flex flex-col gap-2">
                    <PayChoice
                      on={payment === "preorder"}
                      onClick={() => setPayment("preorder")}
                      title="Pay pre-order"
                      desc={`Customer pays ${formatCedi(bags * unitPrice)} now. Marked paid in ledger.`}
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

                {/* Note */}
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
              </>
            )}
          </>
        )}
      </div>

      {/* Sticky save */}
      <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-ft-surface-muted from-30% to-transparent px-5 pb-8 pt-3.5">
        <Button
          disabled={!canSave || saving}
          onClick={handleSave}
          className="h-14 w-full rounded-2xl bg-ft-accent text-base font-semibold hover:bg-ft-accent/90"
        >
          {saving
            ? "Saving…"
            : isEdit
              ? "Save changes"
              : includeOrder
                ? `Save · queue ${bags} bag${bags > 1 ? "s" : ""}`
                : "Save customer"}
        </Button>
      </div>
    </div>
  );
}

function SectionLabel({
  children,
  noMargin,
}: {
  children: React.ReactNode;
  noMargin?: boolean;
}) {
  return (
    <div
      className={cn(
        "px-1 text-[11px] font-bold uppercase tracking-widest text-ft-text-mute",
        !noMargin && "mt-1 -mb-1"
      )}
    >
      {children}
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
        {on && (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12.5 4.5 4.5L19 7" />
          </svg>
        )}
      </div>
    </div>
  );
}
