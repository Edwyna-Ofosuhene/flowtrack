"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { showToast } from "@/components/ft/toast";
import { initials as makeInitials } from "@/lib/constants";

interface AddCrewSheetProps {
  onCancel: () => void;
  onSaved: () => void;
}

export function AddCrewSheet({ onCancel, onSaved }: AddCrewSheetProps) {
  const [name, setName] = useState("");
  const [initialsVal, setInitialsVal] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const supabase = createClient();

  const autoInitials = name.trim() ? makeInitials(name) : "";

  async function handleSave() {
    if (!name.trim() || submitting) return;
    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSubmitting(false);
      return;
    }

    await supabase.from("crew").insert({
      user_id: user.id,
      name: name.trim(),
      initials: (initialsVal.trim() || autoInitials).toUpperCase(),
      is_owner: false,
    });

    showToast(`${name.trim()} added to crew`);
    setSubmitting(false);
    onSaved();
  }

  return (
    <div className="px-5 pt-2 pb-8">
      {/* Name */}
      <div className="mb-4">
        <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
          Name
        </Label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Kwame Mensah"
          className="h-[52px] rounded-[14px] bg-muted text-base"
          autoFocus
        />
      </div>

      {/* Initials */}
      <div className="mb-6">
        <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-ft-text-mute">
          Initials
        </Label>
        <Input
          value={initialsVal}
          onChange={(e) => setInitialsVal(e.target.value.slice(0, 3))}
          placeholder={autoInitials || "KM"}
          className="h-[52px] rounded-[14px] bg-muted text-base uppercase tracking-widest"
          maxLength={3}
        />
        <p className="mt-1 px-1 text-[11px] text-ft-text-faint">
          Auto-generated from name if left blank.
        </p>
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
          disabled={!name.trim() || submitting}
          onClick={handleSave}
          className="h-14 flex-1 bg-ft-accent text-base font-semibold hover:bg-ft-accent/90"
        >
          {submitting ? "Saving…" : "Add member"}
        </Button>
      </div>
    </div>
  );
}
