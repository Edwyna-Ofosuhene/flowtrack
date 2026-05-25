"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Trash2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stepper } from "@/components/ft/stepper";
import { ConfirmDialog } from "@/components/ft/confirm-dialog";
import { showToast } from "@/components/ft/toast";
import { useHalls } from "@/lib/halls-context";

interface ManageHallsSheetProps {
  onClose: () => void;
}

function autoCode(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  // Extract digits or use first two letters uppercase
  const digits = trimmed.replace(/\D/g, "");
  if (digits) return digits;
  return trimmed.slice(0, 2).toUpperCase();
}

export function ManageHallsSheet({ onClose }: ManageHallsSheetProps) {
  const { halls, refetch } = useHalls();
  const [adding, setAdding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // New hall form — only name + floors
  const [name, setName] = useState("");
  const [floors, setFloors] = useState(3);
  const [submitting, setSubmitting] = useState(false);

  const supabase = createClient();

  async function handleAdd() {
    if (!name.trim() || submitting) return;
    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSubmitting(false);
      return;
    }

    const { error } = await supabase.from("halls").insert({
      user_id: user.id,
      name: name.trim(),
      code: autoCode(name),
      floors,
    });

    if (error) {
      showToast("Failed to add hall");
    } else {
      showToast(`${name.trim()} added`);
      setName("");
      setFloors(3);
      setAdding(false);
      await refetch();
    }
    setSubmitting(false);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("halls").delete().eq("id", id);
    if (error) {
      showToast("Cannot delete — hall may have customers or stock linked");
    } else {
      showToast("Hall removed");
      await refetch();
    }
    setConfirmDelete(null);
  }

  const hallForDelete = confirmDelete
    ? halls.find((h) => h.id === confirmDelete)
    : null;

  return (
    <div className="px-5 pt-2 pb-8">
      {/* Existing halls */}
      <div className="space-y-2.5">
        {halls.length === 0 && (
          <div className="rounded-2xl border border-ft-border bg-ft-surface p-6 text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-ft-text-mute">
              <Building2 className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-ft-text">No halls yet</p>
            <p className="mt-1 text-xs text-ft-text-mute">
              Add your first hall to start tracking stock and customers.
            </p>
          </div>
        )}

        {halls.map((hall) => (
          <div
            key={hall.id}
            className="flex items-center gap-3.5 rounded-2xl border border-ft-border bg-ft-surface p-4"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ft-accent-soft text-ft-accent font-bold text-lg">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-bold tracking-tight text-ft-text">
                {hall.name}
              </div>
              <div className="mt-0.5 text-xs text-ft-text-mute">
                {hall.floors} floor{hall.floors !== 1 ? "s" : ""}
              </div>
            </div>
            <button
              onClick={() => setConfirmDelete(hall.id)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ft-risk-soft text-ft-risk"
              aria-label={`Remove ${hall.name}`}
            >
              <Trash2 className="h-[18px] w-[18px]" />
            </button>
          </div>
        ))}
      </div>

      {/* Add new hall */}
      {!adding ? (
        <button
          onClick={() => setAdding(true)}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ft-border text-sm font-semibold text-ft-text-mute"
        >
          <Plus className="h-4 w-4" />
          Add hall
        </button>
      ) : (
        <div className="mt-4 rounded-2xl border border-ft-accent/40 bg-ft-surface p-4 space-y-4">
          <div className="text-[15px] font-bold tracking-tight text-ft-text">
            New hall
          </div>

          {/* Name */}
          <div>
            <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
              Hall name
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Hall 7, Africa Hall"
              className="h-[48px] rounded-[14px] bg-muted text-base"
            />
          </div>

          {/* Floors */}
          <div>
            <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
              Number of floors
            </Label>
            <div className="flex items-center justify-center rounded-2xl border border-ft-border bg-ft-surface p-3">
              <Stepper value={floors} onChange={setFloors} min={1} max={20} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2.5 pt-1">
            <Button
              variant="outline"
              className="h-12 flex-1 text-base font-semibold"
              onClick={() => setAdding(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={!name.trim() || submitting}
              onClick={handleAdd}
              className="h-12 flex-1 bg-ft-accent text-base font-semibold hover:bg-ft-accent/90"
            >
              {submitting ? "Adding…" : "Add hall"}
            </Button>
          </div>
        </div>
      )}

      {/* Close */}
      <Button
        variant="outline"
        className="mt-6 h-12 w-full text-base font-semibold"
        onClick={onClose}
      >
        Done
      </Button>

      {/* Delete confirm */}
      {hallForDelete && (
        <ConfirmDialog
          title="Remove hall?"
          message={
            <>
              Remove <b>{hallForDelete.name}</b>? Customers and stock in this
              hall may become orphaned.
            </>
          }
          confirmLabel="Remove"
          danger
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => handleDelete(hallForDelete.id)}
        />
      )}
    </div>
  );
}
