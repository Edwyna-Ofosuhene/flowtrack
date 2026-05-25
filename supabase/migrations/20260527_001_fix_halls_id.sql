-- Fix halls table: id should be uuid with auto-generation
-- Also make code and rooms_per_floor have sensible defaults

-- Drop FK constraints on halls.id first (customers.hall, stock.hall, inventory_log.hall reference hall names not ids)
-- halls.id is only used as a primary key, not referenced by FKs in other tables

-- Recreate id column as uuid with default
ALTER TABLE halls
  ALTER COLUMN id SET DATA TYPE uuid USING gen_random_uuid(),
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Make code default to empty string (we'll auto-generate it from name)
ALTER TABLE halls
  ALTER COLUMN code SET DEFAULT '';

-- rooms_per_floor already defaults to 0, which is correct
