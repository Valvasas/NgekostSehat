/**
 * Script lokal untuk menyiapkan Akun Demo Juri IT Competition 2026 di Supabase.
 *
 * CARA PAKAI:
 *   1. Pastikan `.env` sudah berisi `VITE_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
 *      `DEMO_USER_EMAIL`, dan `DEMO_USER_PASSWORD`.
 *   2. Jalankan migrasi & seed database terlebih dahulu (`supabase db reset`).
 *   3. Jalankan: `npm run seed:demo`
 *
 * KEAMANAN: Script ini HANYA untuk terminal lokal admin/tim dan tidak pernah dibundle ke Vite.
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const demoEmail = process.env.DEMO_USER_EMAIL?.trim() || 'juri.demo@ngekossehat.local';
const demoPassword = process.env.DEMO_USER_PASSWORD?.trim();

if (!supabaseUrl || !serviceRoleKey || serviceRoleKey.startsWith('isi-hanya-di-env')) {
  console.error(
    'Gagal: Pastikan VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY sudah diisi di .env lokal.',
  );
  process.exit(1);
}

if (!demoPassword) {
  console.error('Gagal: Isi DEMO_USER_PASSWORD di .env sebelum menjalankan script ini.');
  process.exit(1);
}

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function ensureDemoUser() {
  const { data: listData, error: listErr } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (listErr) throw listErr;

  const existing = listData.users.find(
    (user) => user.email?.toLowerCase() === demoEmail.toLowerCase(),
  );

  if (existing) {
    const { data, error } = await admin.auth.admin.updateUserById(existing.id, {
      password: demoPassword,
      email_confirm: true,
    });
    if (error) throw error;
    return data.user;
  }

  const { data, error } = await admin.auth.admin.createUser({
    email: demoEmail,
    password: demoPassword,
    email_confirm: true,
    user_metadata: { display_name: 'Raka Pratama (Demo Juri)' },
  });
  if (error) throw error;
  return data.user;
}

async function main() {
  const user = await ensureDemoUser();
  console.log(`Akun demo siap: ${user.email} (${user.id})`);

  const { data: indramayu, error: cityErr } = await admin
    .from('cities')
    .select('id, name')
    .eq('name', 'Indramayu')
    .single();
  if (cityErr) throw cityErr;

  const { error: profileErr } = await admin.from('profiles').upsert(
    {
      id: user.id,
      display_name: 'Raka Pratama',
      sex: 'pria',
      age: 19,
      height_cm: 165,
      weight_kg: 58,
      activity_level: 'ringan',
      goal: 'jaga',
      monthly_budget_idr: 750_000,
      city_id: indramayu.id,
    },
    { onConflict: 'id' },
  );
  if (profileErr) throw profileErr;

  const { data: menus, error: menusErr } = await admin
    .from('menus')
    .select('id, meal_type, price_idr, kcal')
    .eq('city_id', indramayu.id);
  if (menusErr) throw menusErr;

  const byMeal = {
    sarapan: menus.filter((m) => m.meal_type === 'sarapan'),
    siang: menus.filter((m) => m.meal_type === 'siang'),
    malam: menus.filter((m) => m.meal_type === 'malam'),
  };

  const logsToInsert = [];
  const today = new Date();
  for (let offset = 1; offset <= 7; offset += 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const logDate = toISODate(day);

    for (const slot of ['sarapan', 'siang', 'malam']) {
      const pool = byMeal[slot];
      if (!pool.length) continue;
      const picked = pool[(offset - 1) % pool.length];
      logsToInsert.push({
        user_id: user.id,
        log_date: logDate,
        meal_type: slot,
        menu_id: picked.id,
        price_idr: picked.price_idr,
        kcal: picked.kcal,
      });
    }
  }

  if (logsToInsert.length > 0) {
    const { error: logErr } = await admin
      .from('user_logs')
      .upsert(logsToInsert, { onConflict: 'user_id,log_date,meal_type' });
    if (logErr) throw logErr;
  }

  console.log(`Profil Raka & ${logsToInsert.length} riwayat makan contoh (7 hari) berhasil diisi.`);
}

main().catch((err) => {
  console.error('Gagal menyiapkan akun demo:', err.message ?? err);
  process.exit(1);
});
