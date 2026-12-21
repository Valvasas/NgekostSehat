import {
  BadgeCheck,
  Check,
  ChevronRight,
  Flame,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
  Sunrise,
  Utensils,
} from 'lucide';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon } from '../lib/dom';
import { formatKalori, formatRupiah } from '../lib/format';
import type { PlannedMenuSlot, PlanSlotType } from '../types/domain';

export interface MealCardOptions {
  slotData: PlannedMenuSlot;
  isEaten?: boolean;
  justChecked?: boolean;
  onSeeRecipe?: (slotData: PlannedMenuSlot) => void;
  onSwapMenu?: (slot: PlanSlotType) => void;
  onToggleEaten?: (slotData: PlannedMenuSlot, nextEaten: boolean) => void;
}

const SLOT_ICONS = {
  sarapan: Sunrise,
  siang: Sun,
  malam: Moon,
};

/**
 * Kartu Menu Inti (`F-02`) sesuai Figma `CARD / MEAL` dan standar Anti-Slop:
 * - Tepat 3 metadata pill netral (`kkal`, `g protein`, mode masak)
 * - Tidak ada spam badge kuning `Data contoh` di setiap kartu
 * - Tautan kontekstual: `Tempat beli` (untuk beli jadi) atau `Lihat resep` (untuk masak sendiri)
 * - Centang verifikasi ringkas hanya bila harga menu sudah dikalibrasi pasar lokal
 */
export function createMealCard(options: MealCardOptions): HTMLElement {
  const { slotData } = options;
  const { menu, slot, allocatedBudgetIdr, effectivePriceIdr } = slotData;
  const isEaten = Boolean(options.isEaten);
  const isBuyReady = menu.tags.includes('beli_jadi');

  const slotIconBadge = createEl('div', {
    className:
      'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-slate-900 bg-slate-50 text-slate-900',
    children: [createLucideIcon(SLOT_ICONS[slot], { size: 19 })],
  });

  const overlineRow = createEl('div', {
    className: 'flex items-center gap-1.5',
    children: [
      createEl('p', {
        className: 'text-[11px] font-bold uppercase tracking-[0.06em] text-emerald-700',
        text: `${COPY.mealSlotLabels[slot]} · Alokasi ${formatRupiah(allocatedBudgetIdr)}`,
      }),
      menu.verified
        ? createEl('span', {
            className: 'inline-flex items-center text-emerald-600',
            attrs: { title: 'Harga bahan terkalibrasi pasar Kab. Indramayu' },
            children: [createLucideIcon(BadgeCheck, { size: 14, label: 'Terverifikasi' })],
          })
        : null,
    ],
  });

  const titleEl = createEl('h3', {
    className: 'mt-0.5 text-[15px] font-bold leading-snug text-slate-900',
    text: menu.name,
  });

  const priceEl = createEl('p', {
    className: 'shrink-0 text-[15px] font-extrabold text-slate-900 tabular-nums',
    text: formatRupiah(effectivePriceIdr),
  });

  const headerRow = createEl('div', {
    className: 'flex items-start justify-between gap-3',
    children: [
      createEl('div', {
        className: 'flex min-w-0 items-start gap-3',
        children: [
          slotIconBadge,
          createEl('div', { className: 'min-w-0', children: [overlineRow, titleEl] }),
        ],
      }),
      priceEl,
    ],
  });

  // Maksimal 3 metadata pill bersih (1-to-3 rule)
  const metaPills = createEl('div', {
    className: 'mt-3 flex flex-wrap items-center gap-1.5',
    children: [
      createEl('span', {
        className:
          'inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 tabular-nums',
        children: [
          createLucideIcon(Flame, { size: 13, className: 'text-slate-500' }),
          formatKalori(menu.kcal),
        ],
      }),
      createEl('span', {
        className:
          'inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 tabular-nums',
        children: [
          createLucideIcon(Utensils, { size: 13, className: 'text-slate-500' }),
          `${Math.round(menu.proteinG)} g protein`,
        ],
      }),
      createEl('span', {
        className: 'rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700',
        text: isBuyReady ? COPY.badges.beliJadi : COPY.badges.masakSendiri,
      }),
    ],
  });

  const divider = createEl('div', { className: 'my-3 border-t border-dashed border-slate-200' });

  const leftAction = isBuyReady
    ? createEl('a', {
        className:
          'ui-tactile inline-flex min-h-11 items-center gap-1 rounded-lg px-1.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50',
        attrs: { href: './lokasi.html' },
        children: [
          createLucideIcon(MapPin, { size: 15 }),
          COPY.actions.whereToBuy,
          createLucideIcon(ChevronRight, { size: 15 }),
        ],
      })
    : createEl('button', {
        className:
          'ui-tactile inline-flex min-h-11 items-center gap-1 rounded-lg px-1.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50 cursor-pointer',
        attrs: { type: 'button' },
        children: [COPY.actions.seeRecipe, createLucideIcon(ChevronRight, { size: 15 })],
        on: {
          click: () => options.onSeeRecipe?.(slotData),
        },
      });

  const swapBtn = createEl('button', {
    className:
      'ui-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-[1.5px] border-slate-900 bg-white text-slate-900 hover:bg-slate-50 cursor-pointer',
    attrs: {
      type: 'button',
      'aria-label': `${COPY.actions.swapMenu} ${COPY.mealSlotLabels[slot]}`,
      title: COPY.actions.swapMenu,
    },
    children: [createLucideIcon(RefreshCw, { size: 15 })],
    on: {
      click: () => options.onSwapMenu?.(slot),
    },
  });

  const eatBtn = createEl('button', {
    className:
      'ui-tactile inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] px-3.5 py-2 text-sm font-bold cursor-pointer ' +
      (isEaten
        ? 'border-emerald-700 bg-emerald-100 text-emerald-900'
        : 'border-slate-900 bg-white text-slate-900 hover:bg-slate-50') +
      (options.justChecked ? ' anim-check-pop' : ''),
    attrs: {
      type: 'button',
      'aria-pressed': String(isEaten),
    },
    children: [
      createLucideIcon(Check, { size: 15 }),
      isEaten ? COPY.actions.alreadyEaten : COPY.actions.markEaten,
    ],
    on: {
      click: () => options.onToggleEaten?.(slotData, !isEaten),
    },
  });

  return createEl('article', {
    className: 'sketch-card-emerald rounded-2xl bg-white p-4',
    children: [
      headerRow,
      metaPills,
      divider,
      createEl('div', {
        className: 'flex flex-wrap items-center justify-between gap-2',
        children: [
          leftAction,
          createEl('div', { className: 'flex items-center gap-2', children: [swapBtn, eatBtn] }),
        ],
      }),
    ],
  });
}
