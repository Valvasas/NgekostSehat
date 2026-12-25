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
import { getMenuPhoto } from '../lib/foodPhotos';
import { formatKalori, formatRupiah } from '../lib/format';
import { isRiceCookerFriendlyCookMenu } from '../services';
import type { PlannedMenuSlot, PlanSlotType } from '../types/domain';
import { createBadge } from './badge';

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
 * Kartu Menu Inti v3 — "Ceramic Plate Card":
 * - Foto makanan nyata 84×84px (sm: 92×92px) dalam bingkai keramik + badge waktu makan
 * - Harga tabular menonjol di dalam tag kertas hangat
 * - State "Sudah disantap" menampilkan aksen emerald lembut + badge selesai
 */
export function createMealCard(options: MealCardOptions): HTMLElement {
  const { slotData } = options;
  const { menu, slot, allocatedBudgetIdr, effectivePriceIdr } = slotData;
  const isEaten = Boolean(options.isEaten);
  const isBuyReady = menu.tags.includes('beli_jadi');
  const riceCookerOk = isRiceCookerFriendlyCookMenu(menu);
  const photo = getMenuPhoto(menu);

  const imgEl = document.createElement('img');
  imgEl.src = photo.src;
  imgEl.alt = photo.alt;
  imgEl.loading = 'lazy';
  imgEl.decoding = 'async';
  imgEl.className = 'h-full w-full object-cover';

  const photoThumb = createEl('button', {
    className:
      'ui-tactile relative h-[80px] w-[80px] shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-slate-900 bg-[#F2EDE4] shadow-[2px_2px_0_0_#0F172A] sm:h-[88px] sm:w-[88px] cursor-pointer',
    attrs: { type: 'button', 'aria-label': `Lihat detail ${menu.name}` },
    children: [
      imgEl,
      createEl('span', {
        className:
          'absolute right-1 bottom-1 flex h-6 w-6 items-center justify-center rounded-lg border border-slate-900 bg-[#FAF8F5]/95 text-slate-900 shadow-xs',
        children: [createLucideIcon(SLOT_ICONS[slot], { size: 12 })],
      }),
    ],
    on: {
      click: () => options.onSeeRecipe?.(slotData),
    },
  });

  const overlineRow = createEl('div', {
    className: 'flex flex-wrap items-center gap-1.5',
    children: [
      createEl('p', {
        className: 'text-[11px] font-extrabold uppercase tracking-[0.07em] text-emerald-800',
        text: `${COPY.mealSlotLabels[slot]} · Jatah ${formatRupiah(allocatedBudgetIdr)}`,
      }),
      menu.verified
        ? createEl('span', {
            className: 'inline-flex items-center text-emerald-700',
            attrs: { title: 'Harga bahan terkalibrasi pasar Kab. Indramayu' },
            children: [createLucideIcon(BadgeCheck, { size: 14, label: 'Terverifikasi' })],
          })
        : null,
    ],
  });

  const titleEl = createEl('h3', {
    className:
      'mt-1 text-[15px] font-extrabold leading-snug sm:text-base ' +
      (isEaten ? 'text-emerald-950' : 'text-slate-900'),
    text: menu.name,
  });

  const priceTag = createEl('div', {
    className:
      'shrink-0 rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] px-2.5 py-1 text-right tabular-nums',
    children: [
      createEl('p', {
        className: 'text-sm font-extrabold text-slate-900 sm:text-[15px]',
        text: formatRupiah(effectivePriceIdr),
      }),
      isEaten
        ? createEl('p', {
            className: 'text-[10px] font-bold text-emerald-700',
            text: 'Tercatat',
          })
        : null,
    ],
  });

  // Maksimal 3 metadata pill bersih + indikator rice cooker khusus menu masak
  const metaPills = createEl('div', {
    className: 'mt-2.5 flex flex-wrap items-center gap-1.5',
    children: [
      createEl('span', {
        className:
          'inline-flex items-center gap-1 rounded-full border border-[#E4DDD0] bg-[#FAF8F5] px-2.5 py-0.5 text-xs font-semibold text-slate-700 tabular-nums',
        children: [
          createLucideIcon(Flame, { size: 12, className: 'text-amber-600' }),
          formatKalori(menu.kcal),
        ],
      }),
      createEl('span', {
        className:
          'inline-flex items-center gap-1 rounded-full border border-[#E4DDD0] bg-[#FAF8F5] px-2.5 py-0.5 text-xs font-semibold text-slate-700 tabular-nums',
        children: [
          createLucideIcon(Utensils, { size: 12, className: 'text-emerald-700' }),
          `${Math.round(menu.proteinG)} g protein`,
        ],
      }),
      createEl('span', {
        className:
          'rounded-full border border-[#E4DDD0] bg-[#F2EDE4]/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700',
        text: isBuyReady ? COPY.badges.beliJadi : COPY.badges.masakSendiri,
      }),
      riceCookerOk ? createBadge('Bisa Rice Cooker', 'sky') : null,
    ],
  });

  const headerRow = createEl('div', {
    className: 'flex items-start justify-between gap-3',
    children: [
      createEl('div', {
        className: 'flex min-w-0 flex-1 items-start gap-3',
        children: [
          photoThumb,
          createEl('div', { className: 'min-w-0 flex-1', children: [overlineRow, titleEl] }),
        ],
      }),
      priceTag,
    ],
  });

  const divider = createEl('div', { className: 'dashed-receipt-rule my-3.5' });

  const leftAction = createEl('div', {
    className: 'flex flex-wrap items-center gap-1',
    children: [
      createEl('button', {
        className:
          'ui-tactile inline-flex min-h-11 items-center gap-1 rounded-xl px-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-50 cursor-pointer',
        attrs: { type: 'button' },
        children: [
          isBuyReady ? 'Detail & porsi' : COPY.actions.seeRecipe,
          createLucideIcon(ChevronRight, { size: 15 }),
        ],
        on: {
          click: () => options.onSeeRecipe?.(slotData),
        },
      }),
      isBuyReady
        ? createEl('a', {
            className:
              'ui-tactile inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-xs font-semibold text-slate-600 hover:bg-[#F2EDE4] hover:text-slate-900',
            attrs: { href: './lokasi.html' },
            children: [createLucideIcon(MapPin, { size: 13 }), COPY.actions.whereToBuy],
          })
        : null,
    ],
  });

  const swapBtn = createEl('button', {
    className:
      'ui-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-[1.5px] border-slate-900 bg-white text-slate-900 hover:bg-[#F2EDE4] cursor-pointer',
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
      'ui-tactile inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] px-3.5 py-2 text-xs font-extrabold sm:text-sm cursor-pointer ' +
      (isEaten
        ? 'border-emerald-800 bg-emerald-700 text-white shadow-[1px_2px_0_0_#0F172A]'
        : 'border-slate-900 bg-white text-slate-900 hover:bg-[#F2EDE4]') +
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
    className:
      'rounded-2xl p-4 transition-colors duration-150 sm:p-4.5 ' +
      (isEaten
        ? 'sketch-card-emerald bg-emerald-50/45'
        : 'sketch-card-emerald bg-white hover:bg-[#FFFEFC]'),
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
