-- ==============================================================================
-- Migration 003: Patokan Harga Bahan Pangan (Kab. Indramayu) & Role Admin
-- 1. Menambahkan kolom `role` ('user' | 'admin') pada `public.profiles`
-- 2. Menambahkan tabel `public.food_prices` untuk acuan harga pasar lokal
-- 3. Mengatur RLS agar publik hanya membaca harga pangan, dan hanya admin
--    yang dapat memoderasi `places`, memperbarui `food_prices`, serta `menus`.
-- ==============================================================================

alter table public.profiles
  add column if not exists role text not null default 'user';

alter table public.profiles
  drop constraint if exists profiles_role_valid;

alter table public.profiles
  add constraint profiles_role_valid check (role in ('user', 'admin'));

-- Cegah user biasa menaikkan role dirinya sendiri menjadi admin
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('anon', 'authenticated') and new.role is distinct from old.role then
    raise exception 'Perubahan role tidak diizinkan dari client.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_prevent_role_escalation on public.profiles;
create trigger trg_profiles_prevent_role_escalation
before update on public.profiles
for each row
execute function public.prevent_profile_role_escalation();

-- Tabel patokan harga bahan pangan pokok per kota
create table if not exists public.food_prices (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities (id) on delete cascade,
  commodity text not null,
  category text not null,
  unit text not null,
  price_idr integer not null,
  portion_amount text not null,
  portion_price_idr integer not null,
  market_source text not null,
  reference_note text not null default '',
  updated_at timestamptz not null default now(),
  constraint food_prices_category_valid check (category in ('pokok', 'protein', 'sayur', 'bumbu')),
  constraint food_prices_price_non_negative check (price_idr >= 0),
  constraint food_prices_portion_price_non_negative check (portion_price_idr >= 0)
);

create index if not exists idx_food_prices_city_category
  on public.food_prices (city_id, category, commodity);

create or replace function public.handle_food_prices_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_food_prices_updated_at on public.food_prices;
create trigger trg_food_prices_updated_at
before update on public.food_prices
for each row
execute function public.handle_food_prices_updated_at();

-- Helper SECURITY DEFINER untuk memeriksa status admin tanpa rekursi RLS pada `profiles`
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- Hak akses tabel untuk food_prices dan admin moderation
grant select on public.food_prices to anon, authenticated;
grant insert, update, delete on public.food_prices to authenticated;
grant insert, update, delete on public.menus to authenticated;
grant update, delete on public.places to authenticated;

alter table public.food_prices enable row level security;

-- Kebijakan RLS food_prices
drop policy if exists "food_prices_select_all" on public.food_prices;
create policy "food_prices_select_all"
on public.food_prices
for select
to anon, authenticated
using (true);

drop policy if exists "food_prices_admin_insert" on public.food_prices;
create policy "food_prices_admin_insert"
on public.food_prices
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "food_prices_admin_update" on public.food_prices;
create policy "food_prices_admin_update"
on public.food_prices
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "food_prices_admin_delete" on public.food_prices;
create policy "food_prices_admin_delete"
on public.food_prices
for delete
to authenticated
using (public.is_admin());

-- Perluas kebijakan admin untuk moderasi warung (places) dan katalog menu (menus)
drop policy if exists "places_admin_select_all" on public.places;
create policy "places_admin_select_all"
on public.places
for select
to authenticated
using (public.is_admin());

drop policy if exists "places_admin_update" on public.places;
create policy "places_admin_update"
on public.places
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "places_admin_delete" on public.places;
create policy "places_admin_delete"
on public.places
for delete
to authenticated
using (public.is_admin());

drop policy if exists "menus_admin_insert" on public.menus;
create policy "menus_admin_insert"
on public.menus
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "menus_admin_update" on public.menus;
create policy "menus_admin_update"
on public.menus
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "menus_admin_delete" on public.menus;
create policy "menus_admin_delete"
on public.menus
for delete
to authenticated
using (public.is_admin());
