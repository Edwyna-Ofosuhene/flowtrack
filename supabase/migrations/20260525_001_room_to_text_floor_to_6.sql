-- Change room column from int to text (rooms can be alphanumeric like "16O", "30M")
alter table public.customers
  drop constraint if exists customers_room_check;

alter table public.customers
  alter column room type text using room::text;

alter table public.customers
  alter column room set default '';

-- Update floor constraint: Hall 7 has 6 floors
alter table public.customers
  drop constraint if exists customers_floor_check;

alter table public.customers
  add constraint customers_floor_check check (floor >= 1 and floor <= 6);
