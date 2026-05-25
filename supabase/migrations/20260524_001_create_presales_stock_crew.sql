-- Payment type enum
create type public.payment_type as enum ('prepaid', 'on-delivery');

-- Delivery method enum
create type public.delivery_method as enum ('room', 'self', 'crew');

-- ══════════════════════════════════════════════════════════════════════
-- Crew table
-- ══════════════════════════════════════════════════════════════════════
create table public.crew (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  initials   text not null default '',
  is_owner   boolean not null default false,
  created_at timestamptz not null default now()
);

create index crew_user_id_idx on public.crew(user_id);

alter table public.crew enable row level security;

create policy "Users can view own crew"
  on public.crew for select using (auth.uid() = user_id);
create policy "Users can insert own crew"
  on public.crew for insert with check (auth.uid() = user_id);
create policy "Users can update own crew"
  on public.crew for update using (auth.uid() = user_id);
create policy "Users can delete own crew"
  on public.crew for delete using (auth.uid() = user_id);

-- ══════════════════════════════════════════════════════════════════════
-- Stock table (per-hall inventory levels)
-- ══════════════════════════════════════════════════════════════════════
create table public.stock (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  hall              public.hall_id not null,
  on_hand           int not null default 0,
  last_delivery     timestamptz,
  reorder_threshold int not null default 10,
  created_at        timestamptz not null default now(),
  unique (user_id, hall)
);

alter table public.stock enable row level security;

create policy "Users can view own stock"
  on public.stock for select using (auth.uid() = user_id);
create policy "Users can insert own stock"
  on public.stock for insert with check (auth.uid() = user_id);
create policy "Users can update own stock"
  on public.stock for update using (auth.uid() = user_id);

-- ══════════════════════════════════════════════════════════════════════
-- Inventory log (tricycle drops, supplier deliveries)
-- ══════════════════════════════════════════════════════════════════════
create table public.inventory_log (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  hall       public.hall_id not null,
  bags       int not null,
  date       timestamptz not null default now(),
  source     text not null default '',
  unit_cost  decimal(10,2) not null default 7.00,
  notes      text not null default '',
  created_at timestamptz not null default now()
);

create index inventory_log_user_id_idx on public.inventory_log(user_id);

alter table public.inventory_log enable row level security;

create policy "Users can view own inventory_log"
  on public.inventory_log for select using (auth.uid() = user_id);
create policy "Users can insert own inventory_log"
  on public.inventory_log for insert with check (auth.uid() = user_id);

-- ══════════════════════════════════════════════════════════════════════
-- Pre-sales (orders) table
-- ══════════════════════════════════════════════════════════════════════
create table public.presales (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  customer_id     uuid not null references public.customers(id) on delete cascade,
  bags            int not null default 1,
  queued_at       timestamptz not null default now(),
  payment         public.payment_type not null default 'on-delivery',
  paid            boolean not null default false,
  delivered       boolean not null default false,
  delivery_method public.delivery_method not null default 'room',
  runner_id       uuid references public.crew(id) on delete set null,
  note            text not null default '',
  created_at      timestamptz not null default now()
);

create index presales_user_id_idx on public.presales(user_id);
create index presales_customer_id_idx on public.presales(customer_id);

alter table public.presales enable row level security;

create policy "Users can view own presales"
  on public.presales for select using (auth.uid() = user_id);
create policy "Users can insert own presales"
  on public.presales for insert with check (auth.uid() = user_id);
create policy "Users can update own presales"
  on public.presales for update using (auth.uid() = user_id);
create policy "Users can delete own presales"
  on public.presales for delete using (auth.uid() = user_id);
