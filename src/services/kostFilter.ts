import type { DietaryRestriction, KostEquipment, MenuItem } from '../types/domain';

/**
 * Layanan murni untuk menyaring menu berdasarkan kondisi nyata anak kost:
 * 1. Alat masak yang tersedia di kamar (Rice Cooker, Panci Listrik, Tanpa Alat, atau Semua Alat).
 * 2. Pantangan/alergi makan harian (Tanpa Pedas, Tanpa Seafood, Ramah Maag).
 *
 *Catatan arsitektur: modul ini 100% fungsi murni (tanpa DOM, jaringan, atau storage)
 * sehingga mudah diuji dengan Vitest dan mudah dijelaskan saat presentasi juri.
 */

const RICE_COOKER_COOK_REGEX = /\b(kukus|rebus|seduh|rice cooker|sayur bening)\b/i;
const NEEDS_FRY_OR_SAUTE_REGEX = /\b(goreng|dadar|tumis|orak-arik|panggang|wajan|teflon)\b/i;
const PANCI_LISTRIK_REGEX = /\b(sup|sop|rebus|kuah|tumis|orak-arik|dadar|teflon|seduh|kukus)\b/i;
const DEEP_FRY_REGEX =
  /\b(ayam goreng|lele goreng|ikan kembung goreng|tempe goreng|tahu goreng|mendoan|geprek)\b/i;

const SPICY_REGEX = /\b(cabai|cabe|sambal|balado|geprek|penyet|rawit|pedas)\b/i;
const SEAFOOD_REGEX = /\b(tongkol|kembung|pindang|udang|cumi|seafood|ikan laut)\b/i;
const MAAG_TRIGGER_REGEX = /\b(sayur asem|asem|lodeh|gulai|padang)\b/i;

function getMenuSearchText(menu: MenuItem): string {
  const ingredientNames = menu.ingredients.map((ing) => ing.name).join(' ');
  const tagText = menu.tags.join(' ');
  return `${menu.name} ${ingredientNames} ${tagText}`.toLowerCase();
}

function getMenuStepsText(menu: MenuItem): string {
  return `${menu.name} ${menu.steps.join(' ')}`.toLowerCase();
}

/**
 * Mengecek apakah menu bertipe `masak_sendiri` bisa dibuat hanya dengan rice cooker / air panas
 * (berguna untuk menampilkan badge "Bisa Rice Cooker" pada kartu menu).
 */
export function isRiceCookerFriendlyCookMenu(menu: MenuItem): boolean {
  if (!menu.tags.includes('masak_sendiri')) {
    return false;
  }
  if (menu.tags.includes('rice_cooker')) {
    return true;
  }
  const stepsText = getMenuStepsText(menu);
  return RICE_COOKER_COOK_REGEX.test(stepsText) && !NEEDS_FRY_OR_SAUTE_REGEX.test(stepsText);
}

/**
 * Mengecek apakah suatu menu kompatibel dengan alat masak yang tersedia di kamar kost.
 * - `semua_alat`: semua menu lolos.
 * - `tanpa_masak`: khusus menu `beli_jadi` atau bertag `tanpa_masak`.
 * - `rice_cooker`: menu `beli_jadi`, bertag `rice_cooker`, atau menu masak kukus/rebus/seduh.
 * - `panci_listrik`: seluruh menu `rice_cooker`, bertag `panci_listrik`, atau tumis/sup 1 panci tanpa deep-fry.
 */
export function matchesKostEquipment(menu: MenuItem, equipment: KostEquipment): boolean {
  if (equipment === 'semua_alat') {
    return true;
  }
  if (equipment === 'tanpa_masak') {
    return menu.tags.includes('beli_jadi') || menu.tags.includes('tanpa_masak');
  }
  if (equipment === 'rice_cooker') {
    return (
      menu.tags.includes('beli_jadi') ||
      menu.tags.includes('tanpa_masak') ||
      menu.tags.includes('rice_cooker') ||
      isRiceCookerFriendlyCookMenu(menu)
    );
  }
  // panci_listrik
  if (matchesKostEquipment(menu, 'rice_cooker') || menu.tags.includes('panci_listrik')) {
    return true;
  }
  const stepsText = getMenuStepsText(menu);
  return PANCI_LISTRIK_REGEX.test(stepsText) && !DEEP_FRY_REGEX.test(menu.name.toLowerCase());
}

/**
 * Mengembalikan daftar kategori alat yang kompatibel dengan menu (mis. untuk label edukasi).
 */
export function getMenuEquipmentBadges(menu: MenuItem): KostEquipment[] {
  const badges: KostEquipment[] = [];
  if (matchesKostEquipment(menu, 'tanpa_masak')) badges.push('tanpa_masak');
  if (isRiceCookerFriendlyCookMenu(menu)) badges.push('rice_cooker');
  if (matchesKostEquipment(menu, 'panci_listrik') && !badges.includes('rice_cooker')) {
    badges.push('panci_listrik');
  }
  return badges;
}

/**
 * Mengecek apakah menu aman terhadap seluruh pantangan/alergi yang dipilih mahasiswa.
 * Note: lada/merica diperbolehkan pada filter `tanpa_pedas`.
 */
export function matchesDietaryRestrictions(
  menu: MenuItem,
  restrictions: readonly DietaryRestriction[],
): boolean {
  if (restrictions.length === 0) {
    return true;
  }

  const text = getMenuSearchText(menu);

  for (const rule of restrictions) {
    if (rule === 'tanpa_pedas' && SPICY_REGEX.test(text)) {
      return false;
    }
    if (rule === 'tanpa_seafood' && SEAFOOD_REGEX.test(text)) {
      return false;
    }
    if (rule === 'ramah_maag') {
      if (SPICY_REGEX.test(text) || MAAG_TRIGGER_REGEX.test(text)) {
        return false;
      }
      // Mi instan polos tanpa telur/protein tambahan dihindari untuk penderita maag
      if (menu.isInstantNoodle && menu.proteinG < 10 && !menu.tags.includes('pakai_telur')) {
        return false;
      }
    }
  }

  return true;
}
