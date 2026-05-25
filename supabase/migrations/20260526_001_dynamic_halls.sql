-- ══════════════════════════════════════════════════════════════════════
-- Create halls table (replaces hardcoded hall_id enum)
-- ══════════════════════════════════════════════════════════════════════
create table public.halls (
  id         text primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  code       text not null,          -- short prefix for room formatting, e.g. "7", "AH"
  floors     int not null default 4,
  rooms_per_floor int not null default 0,  -- 0 = free-text room input
  created_at timestamptz not null default now()
);

create index halls_user_id_idx on public.halls(user_id);

alter table public.halls enable row level security;

create policy "Users can view own halls"
  on public.halls for select using (auth.uid() = user_id);
create policy "Users can insert own halls"
  on public.halls for insert with check (auth.uid() = user_id);
create policy "Users can update own halls"
  on public.halls for update using (auth.uid() = user_id);
create policy "Users can delete own halls"
  on public.halls for delete using (auth.uid() = user_id);

-- ══════════════════════════════════════════════════════════════════════
-- Convert hall columns from enum to text
-- ══════════════════════════════════════════════════════════════════════

-- customers.hall
alter table public.customers
  alter column hall type text using hall::text;

alter table public.customers
  alter column hall set default '';

-- stock.hall
alter table public.stock
  drop constraint if exists stock_user_id_hall_key;

alter table public.stock
  alter column hall type text using hall::text;

-- inventory_log.hall
alter table public.inventory_log
  alter column hall type text using hall::text;

-- Re-add unique constraint on stock
alter table public.stock
  add constraint stock_user_id_hall_key unique (user_id, hall);

-- Drop the old enum type
drop type if exists public.hall_id;

-- Add batch tracking columns to inventory_log
alter table public.inventory_log
  add column if not exists sold int not null default 0;
