/**
 * Helper pemformatan angka, Rupiah, kalori, dan tanggal dalam format Indonesia.
 */

const idNumberFormatter = new Intl.NumberFormat('id-ID');

/**
 * Memformat nilai Rupiah dengan pemisah ribuan titik (`Rp25.000` atau `Rp 25.000`).
 */
export function formatRupiah(amount: number, withSpace = false): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const absFormatted = idNumberFormatter.format(Math.abs(rounded));
  const prefix = rounded < 0 ? '-Rp' : 'Rp';
  return withSpace ? `${prefix} ${absFormatted}` : `${prefix}${absFormatted}`;
}

/**
 * Memformat angka desimal dengan koma Indonesia (`21,3`).
 */
export function formatAngka(value: number, fractionDigits = 1): string {
  if (!Number.isFinite(value)) {
    return '0';
  }
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

/**
 * Memformat angka kalori (`1.980 kkal`).
 */
export function formatKalori(kcal: number): string {
  const rounded = Math.round(Number.isFinite(kcal) ? kcal : 0);
  return `${idNumberFormatter.format(rounded)} kkal`;
}

/**
 * Mengubah Date menjadi string tanggal lokal `YYYY-MM-DD` (hindari geser hari akibat UTC).
 */
export function toLocalISODate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
