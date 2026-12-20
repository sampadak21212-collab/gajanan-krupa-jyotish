-- =========================================================================
-- Gajanan Krupa Jyotish — Supabase Postgres & Storage Schema
-- Run this once in: Supabase Dashboard → SQL Editor → New Query → Run
-- =========================================================================

-- 1. Core application state table (server-side access only!)
create table if not exists public.app_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row-Level Security (RLS).
-- Intentionally NO policies for `anon` or `authenticated` roles:
-- ONLY the server-side Next.js API routes using SUPABASE_SERVICE_ROLE_KEY
-- can read/write this table (which contains admin password hashes, bookings,
-- orders, enquiries, and payment references).
alter table public.app_state enable row level security;

-- Explicitly revoke direct Data API access from public roles as defense-in-depth
revoke all on table public.app_state from anon, authenticated;

-- 2. Auto-update `updated_at` timestamp on every write
create or replace function public.set_app_state_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_app_state_updated_at on public.app_state;
create trigger trg_app_state_updated_at
  before update on public.app_state
  for each row
  execute function public.set_app_state_updated_at();

-- 3. Ensure public Storage bucket `media` exists for images & short videos
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

-- Public read-only access to uploaded media files (uploads/deletes happen server-side only)
drop policy if exists "Public read access for media bucket" on storage.objects;
create policy "Public read access for media bucket"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media');
