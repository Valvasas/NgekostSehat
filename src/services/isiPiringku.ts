import type { IsiPiringkuScore, MenuItem } from '../types/domain';

/**
 * Layanan murni untuk menghitung skor keseimbangan gizi harian ala pedoman
 * "Isi Piringku" Kemenkes RI (skala transparan 0–100 poin).
 *
 * Rubrik penilaian (mudah diaudit & dijelaskan ke juri):
 * 1. Kecukupan Protein (40 poin): membandingkan total protein harian dengan target 0,95 g/kg BB (min. 50 g).
 * 2. Kehadiran Sayur & Buah (35 poin): 3 piring -> 35, 2 piring -> 26, 1 piring -> 14, 0 piring -> 0.
 * 3. Proporsi Makro & Batas Mi Instan (25 poin):
 *    - Pengurangan 8 poin jika karbohidrat > 72% atau < 40% dari total energi makro.
 *    - Pengurangan 7 poin jika lemak > 35% dari total energi makro.
 *    - Pengurangan 10 poin jika ada mi instan polos (< 10 g protein), atau 4 poin jika > 1 porsi mi dalam sehari.
 */

const VEGETABLE_OR_FRUIT_REGEX =
  /\b(kangkung|bayam|sawi|pakcoy|wortel|kol|kubis|tauge|buncis|tomat|timun|terong|labu|singkong|jamur|sayur|capcay|pecel|gado-gado|lalap|lalapan|pisang|buah)\b/i;

function clamp(min: number, max: number, value: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Mendeteksi apakah sebuah menu sudah menyertakan komponen sayur atau buah.
 */
export function menuHasVegetableOrFruit(menu: MenuItem): boolean {
  if (menu.tags.includes('pakai_sayur')) {
    return true;
  }
  const combined = `${menu.name} ${menu.ingredients.map((i) => i.name).join(' ')}`;
  return VEGETABLE_OR_FRUIT_REGEX.test(combined);
}

/**
 * Menghitung skor "Isi Piringku" (0–100) dari daftar menu 1 hari (umumnya 3 slot makan).
 */
export function calculateIsiPiringkuScore(params: {
  menus: readonly MenuItem[];
  weightKg?: number;
}): IsiPiringkuScore {
  const { menus, weightKg = 58 } = params;
  const safeWeight = Number.isFinite(weightKg) && weightKg > 0 ? weightKg : 58;
  const targetProteinG = Math.max(50, Math.round(safeWeight * 0.95));

  const totalProteinG = menus.reduce((sum, m) => sum + m.proteinG, 0);
  const totalCarbsG = menus.reduce((sum, m) => sum + m.carbsG, 0);
  const totalFatG = menus.reduce((sum, m) => sum + m.fatG, 0);

  // 1. Poin protein (maks. 40)
  const proteinAdequacyPct = Math.round((totalProteinG / targetProteinG) * 100);
  const proteinPoints = Math.min(40, Math.round((totalProteinG / targetProteinG) * 40));

  // 2. Poin sayur & buah per waktu makan (maks. 35)
  const vegSlotsCount = Math.min(3, menus.filter(menuHasVegetableOrFruit).length);
  const vegPointsMap: Record<number, number> = { 0: 0, 1: 14, 2: 26, 3: 35 };
  const vegPoints = vegPointsMap[vegSlotsCount] ?? 0;

  // 3. Poin keseimbangan makronutrien (4 kkal/g karbo & protein, 9 kkal/g lemak)
  const carbsKcal = totalCarbsG * 4;
  const proteinKcal = totalProteinG * 4;
  const fatKcal = totalFatG * 9;
  const totalMacroKcal = Math.max(1, carbsKcal + proteinKcal + fatKcal);

  const carbsPct = Math.round((carbsKcal / totalMacroKcal) * 100);
  const proteinPct = Math.round((proteinKcal / totalMacroKcal) * 100);
  const fatPct = Math.max(0, 100 - carbsPct - proteinPct);

  let balancePoints = 25;
  if (carbsPct > 72 || carbsPct < 40) {
    balancePoints -= 8;
  }
  if (fatPct > 35) {
    balancePoints -= 7;
  }

  const instantMenus = menus.filter((m) => m.isInstantNoodle);
  const hasPlainInstant = instantMenus.some((m) => m.proteinG < 10);
  if (hasPlainInstant) {
    balancePoints -= 10;
  } else if (instantMenus.length > 1) {
    balancePoints -= 4;
  }
  balancePoints = clamp(0, 25, balancePoints);

  const score = clamp(0, 100, proteinPoints + vegPoints + balancePoints);

  let grade: IsiPiringkuScore['grade'];
  let tone: IsiPiringkuScore['tone'];
  if (score >= 80) {
    grade = 'Sangat Seimbang';
    tone = 'emerald';
  } else if (score >= 60) {
    grade = 'Cukup Seimbang';
    tone = 'amber';
  } else {
    grade = 'Perlu Sayur/Protein';
    tone = 'red';
  }

  let summaryTip: string;
  if (hasPlainInstant) {
    summaryTip =
      'Ada mi instan polos hari ini — tambahkan telur dan sawi/pakcoy biar protein & seratnya naik.';
  } else if (vegSlotsCount < 2) {
    summaryTip =
      'Sayurnya baru ketemu di sedikit piring. Coba ganti 1 slot ke tumis kangkung, pecel, atau sayur sop.';
  } else if (proteinAdequacyPct < 80) {
    summaryTip = `Protein hari ini baru ${proteinAdequacyPct}% dari target ${targetProteinG} g — tambah 1 butir telur atau tempe bacem.`;
  } else if (carbsPct > 72) {
    summaryTip =
      'Karbonya agak dominan nih. Seimbangkan dengan tambahan tahu, tempe, atau lalapan segar.';
  } else if (fatPct > 35) {
    summaryTip =
      'Porsi lemak cukup tinggi — sesekali tukar lauk goreng ke kukus, bacem, atau sayur bening.';
  } else if (score >= 80) {
    summaryTip =
      'Piringmu sudah cakep banget! Karbo, protein, dan sayur terbagi rapi ala Isi Piringku Kemenkes RI.';
  } else {
    summaryTip =
      'Sudah cukup oke untuk hari sibuk. Tambah buah lokal seperti pisang atau ekstra sayur bila ada budget sisa.';
  }

  return {
    score,
    grade,
    tone,
    macroSharePct: { carbsPct, proteinPct, fatPct },
    hasVegetableSource: vegSlotsCount > 0,
    vegSlotsCount,
    targetProteinG,
    proteinAdequacyPct,
    summaryTip,
  };
}
