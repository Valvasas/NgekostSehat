import type { MenuItem } from '../types/domain';

export interface FoodPhotoAsset {
  src: string;
  alt: string;
}

/**
 * Memetakan setiap menu anak kost ke foto makanan nyata (photography WebP lokal di `public/photos/`).
 * Menjaga seluruh kartu menu & modal resep tetap segar tanpa bergantung koneksi eksternal.
 */
export function getMenuPhoto(
  menu: Pick<MenuItem, 'name' | 'tags' | 'isInstantNoodle'>,
): FoodPhotoAsset {
  const lower = menu.name.toLowerCase();

  if (menu.isInstantNoodle || lower.includes('mi ') || lower.includes('mie ')) {
    return { src: './photos/mi-telur.webp', alt: `Foto sajian ${menu.name}` };
  }
  if (lower.includes('oat') || lower.includes('bubur') || lower.includes('roti')) {
    return { src: './photos/oat-bubur.webp', alt: `Foto sajian ${menu.name}` };
  }
  if (
    lower.includes('soto') ||
    lower.includes('sop') ||
    lower.includes('bening') ||
    lower.includes('asem') ||
    lower.includes('kuah')
  ) {
    return { src: './photos/sup-soto.webp', alt: `Foto sajian ${menu.name}` };
  }
  if (
    lower.includes('tongkol') ||
    lower.includes('lele') ||
    lower.includes('kembung') ||
    lower.includes('ikan') ||
    lower.includes('pindang')
  ) {
    return { src: './photos/ikan-lauk.webp', alt: `Foto sajian ${menu.name}` };
  }
  if (lower.includes('ayam')) {
    return { src: './photos/nasi-ayam.webp', alt: `Foto sajian ${menu.name}` };
  }
  if (lower.includes('tempe') || lower.includes('tahu') || lower.includes('pecel')) {
    return { src: './photos/tempe-tahu.webp', alt: `Foto sajian ${menu.name}` };
  }
  if (
    lower.includes('kangkung') ||
    lower.includes('bayam') ||
    lower.includes('sawi') ||
    lower.includes('buncis') ||
    lower.includes('capcay')
  ) {
    return { src: './photos/sayur-tumis.webp', alt: `Foto sajian ${menu.name}` };
  }
  return { src: './photos/nasi-telur.webp', alt: `Foto sajian ${menu.name}` };
}
