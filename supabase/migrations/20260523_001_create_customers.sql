-- Create hall enum type
create type public.hall_id as enum ('hall7', 'africa');

-- Create customers table
create table public.customers (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  phone      text not null default '',
  hall       public.hall_id not null default 'hall7',
  floor      int not null default 1 check (floor >= 1 and floor <= 4),
  room       int not null default 1 check (room >= 1 and room <= 12),
  last_sold  timestamptz,
  last_bags  int not null default 0,
  total_bags int not null default 0,
  joined     timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Index for fast lookups by owner
create index customers_user_id_idx on public.customers(user_id);

-- Index for hall filtering
create index customers_hall_idx on public.customers(user_id, hall);

-- Enable Row Level Security
alter table public.customers enable row level security;

-- RLS policies: users can only access their own customers
create policy "Users can view own customers"
  on public.customers for select
  using (auth.uid() = user_id);

create policy "Users can insert own customers"
  on public.customers for insert
  with check (auth.uid() = user_id);

create policy "Users can update own customers"
  on public.customers for update
  using (auth.uid() = user_id);

create policy "Users can delete own customers"
  on public.customers for delete
  using (auth.uid() = user_id);
