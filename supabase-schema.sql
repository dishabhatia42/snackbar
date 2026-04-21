-- ============================================================
-- Snackbar — Supabase schema
-- Paste this into: supabase.com → your project → SQL Editor → Run
-- ============================================================

-- 1. Places table
create table if not exists places (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz default now(),
  updated_at       timestamptz default now(),
  name             text not null,
  city             text not null,
  address          text not null default '',
  lat              double precision not null,
  lng              double precision not null,
  google_place_id  text,
  dish             text,
  notes            text,
  rating           numeric(3,1) check (rating >= 0 and rating <= 10),
  tags             text[] default '{}',
  photos           text[] default '{}'
);

-- 2. Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger places_updated_at
  before update on places
  for each row execute function update_updated_at();

-- 3. Storage bucket for photos
insert into storage.buckets (id, name, public)
values ('snackbar-photos', 'snackbar-photos', true)
on conflict do nothing;

-- 4. Storage policy — allow all operations (single-user app, no auth)
create policy "Public read" on storage.objects
  for select using (bucket_id = 'snackbar-photos');

create policy "Public insert" on storage.objects
  for insert with check (bucket_id = 'snackbar-photos');

create policy "Public delete" on storage.objects
  for delete using (bucket_id = 'snackbar-photos');

-- 5. RLS — off for single-user personal app
alter table places disable row level security;

-- 6. Wishlist table (restaurants to visit)
create table if not exists wishlist (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz default now(),
  name             text not null,
  city             text not null default '',
  address          text not null default '',
  lat              double precision not null default 0,
  lng              double precision not null default 0,
  google_place_id  text,
  notes            text,
  tags             text[] default '{}'
);

alter table wishlist disable row level security;
