-- Migration 001: create reconciliation_estimates table
-- Reversible: see rollback section at the bottom.

create table if not exists public.reconciliation_estimates (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid not null references auth.users(id) on delete cascade,

  -- User-supplied inputs
  name                    text,
  deals_per_year          integer not null check (deals_per_year >= 1),
  avg_ledger_pages        integer not null check (avg_ledger_pages >= 1),
  source_language_complexity text not null check (source_language_complexity in ('Low', 'Medium', 'High')),
  capital_per_deal_usd    numeric(20, 2) not null check (capital_per_deal_usd >= 0),

  -- Computed outputs (stored so history is immutable even if formula changes)
  analyst_hours_per_deal  numeric(10, 2) not null,
  weeks_of_delay_per_deal numeric(10, 4) not null,
  annual_hours_lost       numeric(12, 2) not null,
  annual_dead_capital_usd numeric(20, 2) not null,

  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- Keep updated_at current automatically
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger reconciliation_estimates_updated_at
  before update on public.reconciliation_estimates
  for each row execute function public.set_updated_at();

-- Index for the common "fetch my estimates" query
create index if not exists reconciliation_estimates_user_id_created_at
  on public.reconciliation_estimates (user_id, created_at desc);

-- ─── Row Level Security ────────────────────────────────────────────────────

alter table public.reconciliation_estimates enable row level security;

-- Users can only read their own rows
create policy "owner_select"
  on public.reconciliation_estimates
  for select
  using (auth.uid() = user_id);

-- Users can only insert rows that belong to themselves
create policy "owner_insert"
  on public.reconciliation_estimates
  for insert
  with check (auth.uid() = user_id);

-- Users can only update their own rows
create policy "owner_update"
  on public.reconciliation_estimates
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can only delete their own rows
create policy "owner_delete"
  on public.reconciliation_estimates
  for delete
  using (auth.uid() = user_id);

-- ─── Rollback ─────────────────────────────────────────────────────────────
-- To undo this migration, run:
--
--   drop table if exists public.reconciliation_estimates cascade;
--   drop function if exists public.set_updated_at cascade;
