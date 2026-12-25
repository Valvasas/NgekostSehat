import { ChevronLeft } from 'lucide';
import { isDemoFallbackMode } from '../api/auth';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon } from '../lib/dom';
import { createBadge } from './badge';
import { createSiNasiIllustration } from './illustrations';

export interface AppHeaderOptions {
  title: string;
  backHref?: string;
  rightSlot?: HTMLElement | null;
}

/**
 * Header ringkas aplikasi mobile-first lengkap dengan tombol kembali ≥44px
 * dan indikator jujur saat aplikasi berjalan dalam Mode Demo Lokal (tanpa .env Supabase).
 */
export function createAppHeader(options: AppHeaderOptions): HTMLElement {
  const leftEl = options.backHref
    ? createEl('a', {
        className:
          'inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50',
        attrs: {
          href: options.backHref,
          'aria-label': 'Kembali',
        },
        children: [createLucideIcon(ChevronLeft, { size: 20 })],
      })
    : createEl('a', {
        className: 'inline-flex min-h-11 items-center gap-2',
        attrs: { href: './index.html', 'aria-label': COPY.brand.name },
        children: [
          createSiNasiIllustration(32),
          createEl('span', {
            className: 'text-base font-extrabold tracking-tight text-slate-900',
            text: COPY.brand.name,
          }),
        ],
      });

  const titleEl = options.backHref
    ? createEl('h1', {
        className: 'text-base font-extrabold text-slate-900 truncate',
        text: options.title,
      })
    : null;

  const demoPill = isDemoFallbackMode() ? createBadge('Mode Demo Lokal', 'amber') : null;

  return createEl('header', {
    className:
      'sticky top-0 z-30 border-b border-[#E4DDD0] bg-[#FAF8F5]/92 px-4 py-2.5 backdrop-blur-md',
    children: [
      createEl('div', {
        className: 'mx-auto flex max-w-md items-center justify-between gap-3',
        children: [
          createEl('div', {
            className: 'flex items-center gap-2.5 min-w-0',
            children: [leftEl, titleEl],
          }),
          createEl('div', {
            className: 'flex items-center gap-2 shrink-0',
            children: [options.rightSlot ?? demoPill],
          }),
        ],
      }),
    ],
  });
}
