"use client";

import { cn } from "@/lib/utils";
import type { Customer } from "@/lib/types";

interface RoomMapProps {
  hall: string;
  floor: number;
  roomsPerFloor: number;
  selectedRoom: string;
  onSelect: (room: string) => void;
  existingCustomers: Customer[];
}

export function RoomMap({
  hall,
  floor,
  roomsPerFloor,
  selectedRoom,
  onSelect,
  existingCustomers,
}: RoomMapProps) {
  const N = roomsPerFloor;

  const occupied = new Set(
    existingCustomers
      .filter((x) => x.hall === hall && x.floor === floor)
      .map((x) => x.room)
  );

  const half = Math.ceil(N / 2);
  const topRow = Array.from({ length: half }, (_, i) => String(i + 1));
  const botRow = Array.from({ length: N - half }, (_, i) => String(half + 1 + i));

  return (
    <div className="rounded-[14px] border border-dashed border-ft-border bg-muted p-3.5">
      <RoomRow
        rooms={topRow}
        selected={selectedRoom}
        occupied={occupied}
        onSelect={onSelect}
      />
      {/* Corridor */}
      <div className="relative mx-auto my-3 h-2.5 max-w-[85%] rounded-full bg-ft-surface-alt">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-ft-surface-alt px-2 text-[9px] font-semibold tracking-widest text-ft-text-faint">
          CORRIDOR
        </div>
      </div>
      <RoomRow
        rooms={botRow}
        selected={selectedRoom}
        occupied={occupied}
        onSelect={onSelect}
      />
      {/* Legend */}
      <div className="mt-2.5 flex flex-wrap justify-center gap-3 text-[11px] text-ft-text-faint">
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2 w-2 rounded-sm bg-ft-accent" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2 w-2 rounded-sm bg-ft-accent-soft" />
          Existing
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-2 w-2 rounded-sm border border-ft-border bg-muted" />
          Vacant
        </span>
      </div>
    </div>
  );
}

function RoomRow({
  rooms,
  selected,
  occupied,
  onSelect,
}: {
  rooms: string[];
  selected: string;
  occupied: Set<string>;
  onSelect: (n: string) => void;
}) {
  return (
    <div
      className="grid gap-1.5"
      style={{ gridTemplateColumns: `repeat(${rooms.length}, 1fr)` }}
    >
      {rooms.map((n) => {
        const on = selected === n;
        const occ = occupied.has(n);
        return (
          <button
            key={n}
            type="button"
            onClick={() => onSelect(n)}
            className={cn(
              "flex aspect-square items-center justify-center rounded-lg text-xs font-semibold transition-all",
              on
                ? "bg-ft-accent text-white shadow-[0_4px_10px_rgba(36,86,230,0.25)] scale-105"
                : occ
                  ? "bg-ft-accent-soft text-ft-accent-soft-text border border-transparent"
                  : "border border-ft-border bg-ft-surface text-ft-text"
            )}
          >
            {n.padStart(2, "0")}
          </button>
        );
      })}
    </div>
  );
}
