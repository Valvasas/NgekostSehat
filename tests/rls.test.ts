import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { toFriendlyErrorMessage } from '../src/lib/supabase';
import { buildDailyPlan } from '../src/services/menu';
import type { MenuIngredient, MenuItem } from '../src/types/domain';

const USER_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
const USER_B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';
const ADMIN_USER = 'cccccccc-cccc-4ccc-8ccc-ccccccccccc3';
const INDRAMAYU_ID = '11111111-1111-4111-8111-111111111101';
const SAMPLE_MENU_ID = '22222222-2222-4222-8222-222222220102';

function readSql(relativePath: string): string {
  return readFileSync(resolve(import.meta.dirname, '..', relativePath), 'utf8');
}

async function setSession(
  tx: Transaction,
  role: 'anon' | 'authenticated',
  userId?: string,
): Promise<void> {
  await tx.exec(`set local role ${role};`);
  if (userId) {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true);`, [userId]);
  } else {
    await tx.exec(`select set_config('request.jwt.claim.sub', '', true);`);
  }
}

async function expectSqlFailure(
  tx: Transaction,
  savepointName: string,
  sql: string,
  params: unknown[] = [],
): Promise<{ code?: string; message: string }> {
  await tx.exec(`savepoint ${savepointName};`);
  try {
    await tx.query(sql, params);
    await tx.exec(`release savepoint ${savepointName};`);
    throw new Error(`Query seharusnya ditolak oleh Postgres/RLS, tetapi berhasil: ${sql}`);
  } catch (err) {
    await tx.exec(`rollback to savepoint ${savepointName};`);
    const pgErr = err as { code?: string; message?: string };
    return {
      code: pgErr.code,
      message: pgErr.message ?? String(err),
    };
  }
}

describe('Supabase Migrations, Seed Sample & Row Level Security (Postgres PGlite)', () => {
  let db: PGlite;

  beforeAll(async () => {
    db = new PGlite();

    // Bootstrap minimal skema auth & role Supabase non-superuser agar RLS benar-benar ditegakkan
    await db.exec(`
      create schema if not exists auth;
      create table if not exists auth.users (
        id uuid primary key,
        email text unique
      );
      create or replace function auth.uid()
      returns uuid
      language sql
      stable
      as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
      $$;

      create role anon nologin nosuperuser nobypassrls;
      create role authenticated nologin nosuperuser nobypassrls;
      grant usage on schema auth to anon, authenticated;
      grant execute on function auth.uid() to anon, authenticated;

      insert into auth.users (id, email) values
        ('${USER_A}', 'usera@ngekossehat.test'),
        ('${USER_B}', 'userb@ngekossehat.test'),
        ('${ADMIN_USER}', 'admin@ngekossehat.test');
    `);

    await db.exec(readSql('supabase/migrations/20260101000001_init_schema.sql'));
    await db.exec(readSql('supabase/migrations/20260101000002_rls_policies.sql'));
    await db.exec(readSql('supabase/migrations/20260101000003_food_prices_and_admin.sql'));
    await db.exec(readSql('supabase/seed.sql'));

    // Seed profil admin langsung melalui superuser koneksi test
    await db.exec(`
      insert into public.profiles
        (id, display_name, role, sex, age, height_cm, weight_kg, activity_level, goal, monthly_budget_idr, city_id)
      values
        ('${ADMIN_USER}', 'Admin Verifikator', 'admin', 'pria', 22, 170, 65, 'ringan', 'jaga', 900000, '${INDRAMAYU_ID}');
    `);
  });

  afterAll(async () => {
    await db.close();
  });

  it('memuat 33 menu Indramayu (sebagian terkalibrasi pasar Indramayu, sisanya sample) dan 18 bahan pangan pokok', async () => {
    const cityRes = await db.query<{ id: string; name: string; price_index: string }>(
      `select id, name, price_index from public.cities order by name;`,
    );
    expect(cityRes.rows.map((c) => c.name)).toEqual(['Bandung', 'Indramayu', 'Jakarta']);

    const foodPriceRes = await db.query(`select id from public.food_prices where city_id = $1;`, [
      INDRAMAYU_ID,
    ]);
    expect(foodPriceRes.rows.length).toBeGreaterThanOrEqual(18);

    const menuRes = await db.query<{
      id: string;
      city_id: string;
      name: string;
      meal_type: MenuItem['mealType'];
      price_idr: number;
      kcal: number;
      protein_g: string;
      carbs_g: string;
      fat_g: string;
      ingredients: MenuIngredient[];
      steps: string[];
      tags: string[];
      is_instant_noodle: boolean;
      verified: boolean;
      source: string;
    }>(`select * from public.menus where city_id = $1;`, [INDRAMAYU_ID]);

    expect(menuRes.rows.length).toBeGreaterThanOrEqual(30);
    const verifiedRows = menuRes.rows.filter((r) => r.verified);
    const sampleRows = menuRes.rows.filter((r) => !r.verified);
    expect(verifiedRows.length).toBeGreaterThanOrEqual(10);
    expect(verifiedRows.every((r) => r.source === 'patokan_pasar_indramayu_2026')).toBe(true);
    expect(sampleRows.every((r) => r.source === 'sample')).toBe(true);

    const mappedMenus: MenuItem[] = menuRes.rows.map((row) => ({
      id: row.id,
      cityId: row.city_id,
      name: row.name,
      mealType: row.meal_type,
      priceIdr: row.price_idr,
      kcal: row.kcal,
      proteinG: Number(row.protein_g),
      carbsG: Number(row.carbs_g),
      fatG: Number(row.fat_g),
      ingredients: row.ingredients,
      steps: row.steps,
      tags: row.tags,
      isInstantNoodle: row.is_instant_noodle,
      verified: row.verified,
      source: row.source,
    }));

    const plan = buildDailyPlan({
      menus: mappedMenus,
      dailyBudgetIdr: 25_000,
      targetCalories: 2092,
    });
    expect(plan.status).toBe('ok');
  });

  it('mengisolasi penuh user_logs dan profiles: User B tidak dapat membaca, mengubah, atau menghapus data User A', async () => {
    // User A login dan menyimpan profil + 1 catatan makan
    await db.transaction(async (tx) => {
      await setSession(tx, 'authenticated', USER_A);

      await tx.query(
        `insert into public.profiles
          (id, display_name, sex, age, height_cm, weight_kg, activity_level, goal, monthly_budget_idr, city_id)
         values ($1, 'Raka A', 'pria', 19, 165, 58, 'ringan', 'jaga', 750000, $2);`,
        [USER_A, INDRAMAYU_ID],
      );

      await tx.query(
        `insert into public.user_logs
          (user_id, log_date, meal_type, menu_id, price_idr, kcal)
         values ($1, '2026-11-28', 'sarapan', $2, 6000, 520);`,
        [USER_A, SAMPLE_MENU_ID],
      );
    });

    // User B login dan mencoba membaca, memodifikasi, dan memalsukan data User A
    await db.transaction(async (tx) => {
      await setSession(tx, 'authenticated', USER_B);

      const logsVisibleToB = await tx.query(`select * from public.user_logs;`);
      expect(logsVisibleToB.rows).toHaveLength(0);

      const profilesVisibleToB = await tx.query(`select * from public.profiles;`);
      expect(profilesVisibleToB.rows).toHaveLength(0);

      const updateAttempt = await tx.query(
        `update public.user_logs set price_idr = 0 where user_id = $1 returning id;`,
        [USER_A],
      );
      expect(updateAttempt.rows).toHaveLength(0);

      const deleteAttempt = await tx.query(
        `delete from public.user_logs where user_id = $1 returning id;`,
        [USER_A],
      );
      expect(deleteAttempt.rows).toHaveLength(0);

      // User B mencoba INSERT log dengan user_id milik User A -> wajib ditolak RLS (42501)
      const spoofLogErr = await expectSqlFailure(
        tx,
        'sp_spoof_log',
        `insert into public.user_logs (user_id, log_date, meal_type, menu_id, price_idr, kcal)
         values ($1, '2026-11-28', 'siang', $2, 9500, 780);`,
        [USER_A, SAMPLE_MENU_ID],
      );
      expect(spoofLogErr.code).toBe('42501');

      // User B mencoba INSERT profil mengatasnamakan User A -> wajib ditolak RLS (42501)
      const spoofProfileErr = await expectSqlFailure(
        tx,
        'sp_spoof_profile',
        `insert into public.profiles
          (id, display_name, sex, age, height_cm, weight_kg, activity_level, goal, monthly_budget_idr)
         values ($1, 'Penyusup', 'pria', 20, 170, 65, 'ringan', 'jaga', 900000);`,
        [USER_A],
      );
      expect(spoofProfileErr.code).toBe('42501');
    });

    // Pastikan data asli User A masih utuh setelah percobaan User B
    await db.transaction(async (tx) => {
      await setSession(tx, 'authenticated', USER_A);
      const logsOfA = await tx.query<{ price_idr: number }>(
        `select price_idr from public.user_logs;`,
      );
      expect(logsOfA.rows).toHaveLength(1);
      expect(logsOfA.rows[0]?.price_idr).toBe(6000);
    });
  });

  it('membatasi role anon: hanya boleh membaca cities, menus, dan places yang status=approved', async () => {
    await db.transaction(async (tx) => {
      await setSession(tx, 'anon');

      const menus = await tx.query(`select id from public.menus;`);
      expect(menus.rows.length).toBeGreaterThanOrEqual(30);

      const places = await tx.query<{ status: string }>(`select status from public.places;`);
      expect(places.rows.length).toBeGreaterThanOrEqual(3);
      expect(places.rows.every((p) => p.status === 'approved')).toBe(true);

      // anon dilarang membaca data kesehatan pribadi maupun menulis katalog
      const readProfilesErr = await expectSqlFailure(
        tx,
        'sp_anon_profiles',
        `select * from public.profiles;`,
      );
      expect(readProfilesErr.code).toBe('42501');

      const readLogsErr = await expectSqlFailure(
        tx,
        'sp_anon_logs',
        `select * from public.user_logs;`,
      );
      expect(readLogsErr.code).toBe('42501');

      const writeMenuErr = await expectSqlFailure(
        tx,
        'sp_anon_write_menu',
        `insert into public.menus (city_id, name, meal_type, price_idr, kcal)
         values ($1, 'Menu Palsu', 'siang', 5000, 500);`,
        [INDRAMAYU_ID],
      );
      expect(writeMenuErr.code).toBe('42501');
    });
  });

  it('mengizinkan user login mengusulkan warung status=pending, tetapi menolak auto-approve atau pemalsuan pengirim', async () => {
    await db.transaction(async (tx) => {
      await setSession(tx, 'authenticated', USER_A);

      // Usulan sah (status='pending' dan submitted_by=USER_A) -> berhasil
      await tx.query(
        `insert into public.places (city_id, name, type, address, price_range, submitted_by, status)
         values ($1, 'Warteg Usulan Raka', 'warung', 'Gang Mangga 12', 'Rp8.000-Rp12.000', $2, 'pending');`,
        [INDRAMAYU_ID, USER_A],
      );

      // Usulan langsung status='approved' -> wajib ditolak RLS (42501)
      const directApproveErr = await expectSqlFailure(
        tx,
        'sp_place_approve',
        `insert into public.places (city_id, name, type, address, price_range, submitted_by, status)
         values ($1, 'Warteg Curang', 'warung', 'Jl Raya', 'Rp5.000', $2, 'approved');`,
        [INDRAMAYU_ID, USER_A],
      );
      expect(directApproveErr.code).toBe('42501');

      // Usulan memalsukan submitted_by ke USER_B -> wajib ditolak RLS (42501)
      const spoofSubmitterErr = await expectSqlFailure(
        tx,
        'sp_place_spoof',
        `insert into public.places (city_id, name, type, address, price_range, submitted_by, status)
         values ($1, 'Warteg Palsu', 'warung', 'Jl Raya', 'Rp5.000', $2, 'pending');`,
        [INDRAMAYU_ID, USER_B],
      );
      expect(spoofSubmitterErr.code).toBe('42501');
    });
  });

  it('menegakkan CHECK constraint dan UNIQUE constraint serta menerjemahkan error secara ramah', async () => {
    await db.transaction(async (tx) => {
      await setSession(tx, 'authenticated', USER_A);

      // Duplikasi (user_id, log_date, meal_type) -> error 23505
      const dupErr = await expectSqlFailure(
        tx,
        'sp_dup_log',
        `insert into public.user_logs (user_id, log_date, meal_type, menu_id, price_idr, kcal)
         values ($1, '2026-11-28', 'sarapan', $2, 6000, 520);`,
        [USER_A, SAMPLE_MENU_ID],
      );
      expect(dupErr.code).toBe('23505');
      expect(toFriendlyErrorMessage(dupErr)).not.toContain('user_logs_user_date_meal_unique');

      // Tinggi di luar rentang 100-250 cm -> error 23514
      const checkHeightErr = await expectSqlFailure(
        tx,
        'sp_bad_height',
        `update public.profiles set height_cm = 80 where id = $1;`,
        [USER_A],
      );
      expect(checkHeightErr.code).toBe('23514');
      expect(toFriendlyErrorMessage(checkHeightErr)).not.toContain('profiles_height_range');

      // Harga negatif pada log -> error 23514
      const checkPriceErr = await expectSqlFailure(
        tx,
        'sp_bad_price',
        `insert into public.user_logs (user_id, log_date, meal_type, menu_id, price_idr, kcal)
         values ($1, '2026-11-29', 'malam', $2, -500, 500);`,
        [USER_A, SAMPLE_MENU_ID],
      );
      expect(checkPriceErr.code).toBe('23514');
    });
  });

  it('mencegah eskalasi role oleh user biasa dan memberi izin moderasi penuh kepada admin', async () => {
    // 1. User biasa mencoba menaikkan role menjadi admin -> ditolak trigger
    await db.transaction(async (tx) => {
      await setSession(tx, 'authenticated', USER_A);

      const escalateErr = await expectSqlFailure(
        tx,
        'sp_escalate_role',
        `update public.profiles set role = 'admin' where id = $1;`,
        [USER_A],
      );
      expect(escalateErr.message.toLowerCase()).toContain('role');

      // User biasa juga tidak boleh mengubah tabel harga pangan
      const writeFoodErr = await expectSqlFailure(
        tx,
        'sp_user_food_price',
        `insert into public.food_prices
          (city_id, commodity, category, unit, price_idr, portion_amount, portion_price_idr, market_source)
         values ($1, 'Komoditas Liar', 'pokok', 'kg', 1000, '100 g', 100, 'Palsu');`,
        [INDRAMAYU_ID],
      );
      expect(writeFoodErr.code).toBe('42501');
    });

    // 2. Admin dapat membaca warung pending, menyetujui, dan memperbarui harga pangan
    await db.transaction(async (tx) => {
      await setSession(tx, 'authenticated', ADMIN_USER);

      const pendingRes = await tx.query<{ id: string }>(
        `select id from public.places where status = 'pending' limit 1;`,
      );
      expect(pendingRes.rows.length).toBeGreaterThanOrEqual(1);
      const pendingId = pendingRes.rows[0]?.id;
      if (pendingId) {
        const updated = await tx.query<{ status: string }>(
          `update public.places set status = 'approved' where id = $1 returning status;`,
          [pendingId],
        );
        expect(updated.rows[0]?.status).toBe('approved');
      }

      const fpRes = await tx.query<{ id: string; price_idr: number }>(
        `select id, price_idr from public.food_prices order by commodity limit 1;`,
      );
      const fpId = fpRes.rows[0]?.id;
      if (fpId) {
        const updFp = await tx.query<{ price_idr: number }>(
          `update public.food_prices set price_idr = 14200 where id = $1 returning price_idr;`,
          [fpId],
        );
        expect(updFp.rows[0]?.price_idr).toBe(14200);
      }
    });
  });
});
