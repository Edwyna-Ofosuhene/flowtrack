import type { Hall } from "./types";

// Business logic constants from PRD

export const BASE_COST = 7; // GHS per bag (wholesale)
export const RETAIL_PRICE = 13; // GHS per bag (delivered)
export const PICKUP_PRICE = 11; // GHS per bag (room pickup)
export const PAYOUT_RATE = 2; // GHS per crew-delivered bag
export const REORDER_THRESHOLD = 10; // Low stock warning trigger (bags)
export const HIGH_RISK_DAYS = 7; // Days since last purchase = high depletion risk
export const MEDIUM_RISK_DAYS = 4; // Days since last purchase = medium risk

// ── Hall helpers (work with dynamic Hall objects) ───────────────────

export function hallName(hallId: string, halls: Hall[]): string {
  return halls.find((h) => h.id === hallId)?.name ?? hallId;
}

export function formatRoom(hallId: string, floor: number, room: string, halls: Hall[]): string {
  const hall = halls.find((h) => h.id === hallId);
  if (!hall) return `${floor}-${room}`;
  return `${hall.code}-${floor}-${room}`;
}

export function getHall(hallId: string, halls: Hall[]): Hall | undefined {
  return halls.find((h) => h.id === hallId);
}

// ── Pricing ─────────────────────────────────────────────────────────

export function priceFor(delivery: string): number {
  return delivery === "room" ? PICKUP_PRICE : RETAIL_PRICE;
}

// ── Formatting ──────────────────────────────────────────────────────

export function formatCedi(n: number): string {
  return `GHS ${n.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// ── Date helpers ────────────────────────────────────────────────────

export function localNow(): string {
  return new Date().toISOString();
}

export function formatLocalDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
}

export function formatLocalTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
}

export function daysSince(iso: string): number {
  const ms = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(ms / 86400000));
}

export type RiskLevel = "high" | "medium" | "low";

export function riskLevel(lastSold: string): RiskLevel {
  const d = daysSince(lastSold);
  if (d >= HIGH_RISK_DAYS) return "high";
  if (d >= MEDIUM_RISK_DAYS) return "medium";
  return "low";
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
