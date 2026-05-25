"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stepper } from "@/components/ft/stepper";
import { Segmented } from "@/components/ft/segmented";
import { showToast } from "@/components/ft/toast";
import { hallName, formatCedi, BASE_COST } from "@/lib/constants";
import { useHalls } from "@/lib/halls-context";

interface AddInventorySheetProps {
  onCancel: () => void;
  onSaved: () => void;
}

export function AddInventorySheet({ onCancel, onSaved }: AddInventorySheetProps) {
  const { halls } = useHalls();
  const [hall, setHall] = useState("");
  const [bags, setBags] = useState(10);
  const [source, setSource] = useState("");
  const [unitCost, setUnitCost] = useState(BASE_COST.toString());
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Default to first hall once loaded
  useEffect(() => {
    if (!hall && halls.length > 0) setHall(halls[0].id);
  }, [halls, hall]);

  const supabase = createClient();

  async function handleSave() {
    if (submitting) return;
    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSubmitting(false);
      return;
    }

    const cost = parseFloat(unitCost) || BASE_COST;

    // 1. Insert inventory log entry
    await supabase.from("inventory_log").insert({
      user_id: user.id,
      hall,
      bags,
      date: new Date().toISOString(),
      source: source.trim() || "Tricycle drop",
      unit_cost: cost,
      notes: notes.trim(),
    });

    // 2. Upsert stock row — increment on_hand, update last_delivery
    const { data: existing } = await supabase
      .from("stock")
      .select("id, on_hand")
      .eq("hall", hall)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("stock")
        .update({
          on_hand: existing.on_hand + bags,
          last_delivery: new Date().toISOString(),
        })
        .eq("id", existing.id);
    } else {
      await supabase.from("stock").insert({
        user_id: user.id,
        hall,
        on_hand: bags,
        last_delivery: new Date().toISOString(),
        reorder_threshold: 10,
      });
    }

    showToast(
      `+${bags} bags added to ${hallName(hall, halls)} · ${formatCedi(bags * cost)} total`
    );
    setSubmitting(false);
    onSaved();
  }

  return (
    <div className="px-5 pt-2 pb-8">
      {/* Hall selector */}
      <div className="mb-4">
        <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
          Hall
        </Label>
        <Segmented
          value={hall}
          onChange={setHall}
          options={halls.map((h) => ({ value: h.id, label: h.name }))}
        />
      </div>

      {/* Bags */}
      <div className="mb-4">
        <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
          Bags received
        </Label>
        <div className="flex items-center justify-center rounded-2xl border border-ft-border bg-ft-surface p-4">
          <Stepper value={bags} onChange={setBags} min={1} max={99} />
        </div>
      </div>

      {/* Source */}
      <div className="mb-4">
        <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
          Source
        </Label>
        <Input
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="e.g. Tricycle drop, Supplier delivery"
          className="h-[52px] rounded-[14px] bg-muted text-base"
        />
      </div>

      {/* Unit cost */}
      <div className="mb-4">
        <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
          Unit cost (GHS per bag)
        </Label>
        <Input
          type="number"
          value={unitCost}
          onChange={(e) => setUnitCost(e.target.value)}
          placeholder="7"
          className="h-[52px] rounded-[14px] bg-muted text-base tabular-nums"
        />
      </div>

      {/* Notes */}
      <div className="mb-6">
        <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
          Notes (optional)
        </Label>
        <Input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Morning batch"
          className="h-[52px] rounded-[14px] bg-muted text-base"
        />
      </div>

      {/* Summary */}
      <div className="mb-6 rounded-2xl border border-ft-border bg-ft-surface p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-ft-text-mute">Total cost</span>
          <span className="text-base font-bold tabular-nums text-ft-text">
            {formatCedi(bags * (parseFloat(unitCost) || BASE_COST))}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2.5">
        <Button
          variant="outline"
          className="h-14 flex-1 text-base font-semibold"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          disabled={submitting}
          onClick={handleSave}
          className="h-14 flex-1 bg-ft-accent text-base font-semibold hover:bg-ft-accent/90"
        >
          {submitting ? "Saving…" : "Log inventory"}
        </Button>
      </div>
    </div>
  );
}
