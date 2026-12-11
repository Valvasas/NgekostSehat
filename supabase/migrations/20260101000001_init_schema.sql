-- ==============================================================================
-- Migration 001: Skema Awal Database NgekosSehat
-- Berisi 4 tabel inti dari proposal (cities, menus, places, user_logs) +
-- 1 tabel tambahan (profiles) untuk menyimpan data gizi & budget pengguna.
-- ==============================================================================

-- 1. Tabel Kota & Indeks Harga Lokal
create table public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  province text not null,
  price_index numeric(4, 2) not null default 1.00,
  constraint cities_price_index_positive check (price_index > 0)
);

-- 2. Tabel Katalog Menu & Resep Anak Kost
create table public.menus (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities (id) on delete cascade,
  name text not null,
  meal_type text not null,
  price_idr integer not null,
  kcal integer not null,
  protein_g numeric(6, 1) not null default 0,
  carbs_g numeric(6, 1) not null default 0,
  fat_g numeric(6, 1) not null default 0,
  ingredients jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}'::text[],
  is_instant_noodle boolean not null default false,
  -- Wajib false untuk data contoh awal; hanya menjadi true setelah survei lapangan
  verified boolean not null default false,
  source text not null default 'sample',
  constraint menus_meal_type_valid check (meal_type in ('sarapan', 'siang', 'malam', 'camilan')),
  constraint menus_price_non_negative check (price_idr >= 0),
  constraint menus_kcal_non_negative check (kcal >= 0),
  constraint menus_protein_non_negative check (protein_g >= 0),
  constraint menus_carbs_non_negative check (carbs_g >= 0),
  constraint menus_fat_non_negative check (fat_g >= 0)
);

-- 3. Tabel Lokasi Warung, Pasar & Katering Ramah Kost
create table public.places (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities (id) on delete cascade,
  name text not null,
  type text not null,
  address text not null,
  lat double precision,
  lng double precision,
  price_range text not null,
  submitted_by uuid references auth.users (id) on delete set null,
  status text not null default 'pending',
  constraint places_type_valid check (type in ('warung', 'pasar', 'toko')),
  constraint places_status_valid check (status in ('pending', 'approved'))
);

-- 4. Tabel Catatan Jurnal Makan Pengguna
create table public.user_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  log_date date not null,
  meal_type text not null,
  menu_id uuid references public.menus (id) on delete set null,
  price_idr integer not null,
  kcal integer not null,
  created_at timestamptz not null default now(),
  constraint user_logs_meal_type_valid check (meal_type in ('sarapan', 'siang', 'malam', 'camilan')),
  constraint user_logs_price_non_negative check (price_idr >= 0),
  constraint user_logs_kcal_non_negative check (kcal >= 0),
  constraint user_logs_user_date_meal_unique unique (user_id, log_date, meal_type)
);

-- 5. Tabel Profil Gizi & Budget Pribadi Pengguna (Data Kesehatan Pribadi)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  sex text not null,
  age integer not null,
  height_cm numeric(5, 1) not null,
  weight_kg numeric(5, 1) not null,
  activity_level text not null,
  goal text not null,
  monthly_budget_idr integer not null,
  city_id uuid references public.cities (id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint profiles_sex_valid check (sex in ('pria', 'wanita')),
  constraint profiles_age_range check (age between 10 and 100),
  constraint profiles_height_range check (height_cm between 100 and 250),
  constraint profiles_weight_range check (weight_kg between 20 and 300),
  constraint profiles_activity_valid check (
    activity_level in ('sangat_jarang', 'ringan', 'sedang', 'berat', 'sangat_berat')
  ),
  constraint profiles_goal_valid check (goal in ('turun', 'jaga', 'naik')),
  constraint profiles_budget_non_negative check (monthly_budget_idr >= 0)
);

-- Index untuk kolom yang sering difilter
create index idx_menus_city_meal_price on public.menus (city_id, meal_type, price_idr);
create index idx_places_city_status on public.places (city_id, status);
create index idx_user_logs_user_date on public.user_logs (user_id, log_date desc);

-- Trigger otomatis memperbarui updated_at saat profil diubah
create or replace function public.handle_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function public.handle_profiles_updated_at();
