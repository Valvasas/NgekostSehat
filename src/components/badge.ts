import { COPY } from '../content/copy';
import { createEl } from '../lib/dom';
import type { ImtCategory } from '../types/domain';

export type BadgeTone = 'emerald' | 'amber' | 'red' | 'sky' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-100 text-amber-800 border-amber-200',
  red: 'bg-red-100 text-red-700 border-red-200',
  sky: 'bg-sky-100 text-sky-800 border-sky-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

const IMT_TONES: Record<ImtCategory, BadgeTone> = {
  sangat_kurus: 'sky',
  kurus: 'sky',
  normal: 'emerald',
  gemuk: 'amber',
  obesitas: 'red',
};

/**
 * Membuat badge status berbentuk kapsul dengan kontras tinggi.
 */
export function createBadge(text: string, tone: BadgeTone = 'neutral'): HTMLSpanElement {
  return createEl('span', {
    className: `inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold ${TONE_CLASSES[tone]}`,
    text,
  });
}

/**
 * Badge khusus kategori IMT Kemenkes RI.
 */
export function createImtBadge(category: ImtCategory): HTMLSpanElement {
  return createBadge(COPY.imtLabels[category], IMT_TONES[category]);
}

/**
 * Penanda jujur apakah data menu masih sampel (`verified = false`) atau sudah disurvei lapangan.
 */
export function createVerificationBadge(verified: boolean): HTMLSpanElement {
  return verified
    ? createBadge(COPY.badges.verifiedMenu, 'emerald')
    : createBadge(COPY.badges.sampleMenu, 'amber');
}
