// ── Halls (dynamic) ─────────────────────────────────────────────────

export interface Hall {
  id: string;
  user_id: string;
  name: string;
  code: string;
  floors: number;
  rooms_per_floor: number;
  created_at: string;
}

// ── Customers ───────────────────────────────────────────────────────

export interface Customer {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  hall: string;
  floor: number;
  room: string;
  last_sold: string | null;
  last_bags: number;
  total_bags: number;
  joined: string;
  created_at: string;
}

export type CustomerInsert = Omit<Customer, "id" | "created_at" | "last_sold" | "last_bags" | "total_bags" | "joined"> & {
  last_sold?: string | null;
  last_bags?: number;
  total_bags?: number;
  joined?: string;
};

export type CustomerUpdate = Partial<Omit<Customer, "id" | "user_id" | "created_at">>;

// ── Pre-Sales (Orders) ──────────────────────────────────────────────

export type PaymentType = "prepaid" | "on-delivery";
export type DeliveryMethod = "room" | "self" | "crew";

export interface PreSale {
  id: string;
  user_id: string;
  customer_id: string;
  bags: number;
  queued_at: string;
  payment: PaymentType;
  paid: boolean;
  delivered: boolean;
  delivery_method: DeliveryMethod;
  runner_id: string | null;
  note: string;
  created_at: string;
}

// ── Stock ────────────────────────────────────────────────────────────

export interface Stock {
  id: string;
  user_id: string;
  hall: string;
  on_hand: number;
  last_delivery: string | null;
  reorder_threshold: number;
  created_at: string;
}

// ── Inventory Log ────────────────────────────────────────────────────

export interface InventoryLogEntry {
  id: string;
  user_id: string;
  hall: string;
  bags: number;
  sold: number;
  date: string;
  source: string;
  unit_cost: number;
  notes: string;
  created_at: string;
}

// ── Crew ─────────────────────────────────────────────────────────────

export interface CrewMember {
  id: string;
  user_id: string;
  name: string;
  initials: string;
  is_owner: boolean;
  created_at: string;
}
