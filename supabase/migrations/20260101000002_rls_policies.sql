-- ==============================================================================
-- Migration 002: Row Level Security (RLS) & Hak Akses Role
-- Prinsip keamanan:
-- 1. Semua tabel wajib mengaktifkan RLS.
-- 2. cities & menus hanya boleh dibaca publik, dilarang ditulis lewat anon/authenticated.
-- 3. places hanya tampil yang berstatus 'approved'; user login boleh menambah status 'pending'.
-- 4. user_logs & profiles adalah data pribadi/kesehatan: hanya pemilik (auth.uid()) yang boleh akses.
-- ==============================================================================

-- Beri hak schema & tabel seperlunya ke role anon dan authenticated
grant usage on schema public to anon, authenticated;

grant select on public.cities to anon, authenticated;
grant select on public.menus to anon, authenticated;
grant select on public.places to anon, authenticated;
grant insert on public.places to authenticated;
grant select, insert, update, delete on public.user_logs to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;

-- Aktifkan RLS di semua tabel
alter table public.cities enable row level security;
alter table public.menus enable row level security;
alter table public.places enable row level security;
alter table public.user_logs enable row level security;
alter table public.profiles enable row level security;

-- cities: semua orang boleh membaca, tidak ada policy tulis untuk client
create policy "cities_select_all"
on public.cities
for select
to anon, authenticated
using (true);

-- menus: semua orang boleh membaca, tidak ada policy tulis untuk client
create policy "menus_select_all"
on public.menus
for select
to anon, authenticated
using (true);

-- places: publik hanya melihat lokasi yang sudah disetujui
create policy "places_select_approved"
on public.places
for select
to anon, authenticated
using (status = 'approved');

-- places: user login boleh mengirim usulan baru berstatus 'pending' atas namanya sendiri
create policy "places_insert_pending_own"
on public.places
for insert
to authenticated
with check (
  status = 'pending'
  and submitted_by = auth.uid()
);

-- user_logs: isolasi penuh per pemilik (user_id = auth.uid())
create policy "user_logs_select_own"
on public.user_logs
for select
to authenticated
using (user_id = auth.uid());

create policy "user_logs_insert_own"
on public.user_logs
for insert
to authenticated
with check (user_id = auth.uid());

create policy "user_logs_update_own"
on public.user_logs
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "user_logs_delete_own"
on public.user_logs
for delete
to authenticated
using (user_id = auth.uid());

-- profiles: data kesehatan pribadi, isolasi penuh per pemilik (id = auth.uid())
create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using (id = auth.uid());

create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (id = auth.uid());

create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "profiles_delete_own"
on public.profiles
for delete
to authenticated
using (id = auth.uid());
