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
 * Kartu Menu Inti dengan foto makanan nyata (real food photography) + bingkai sketsa khas NgekosSehat:
 * - Thumbnail foto nyata 72×72 di kiri agar menggugah selera tanpa merusak identitas sketchy
 * - Metadata pill netral (`kkal`, `g protein`, mode masak) + penanda `Bisa Rice Cooker` bila relevan
 * - Semua menu (masak sendiri & beli jadi) bisa dibuka detail gizi/bahannya, plus akses cepat ke lokasi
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
      'ui-tactile relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl border-[1.5px] border-slate-900 bg-slate-100 cursor-pointer',
    attrs: { type: 'button', 'aria-label': `Lihat detail ${menu.name}` },
    children: [
      imgEl,
      createEl('span', {
        className:
          'absolute right-1 bottom-1 flex h-5 w-5 items-center justify-center rounded-md border border-slate-900 bg-white/95 text-slate-900',
        children: [createLucideIcon(SLOT_ICONS[slot], { size: 11 })],
      }),
    ],
    on: {
      click: () => options.onSeeRecipe?.(slotData),
    },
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
          photoThumb,
          createEl('div', { className: 'min-w-0', children: [overlineRow, titleEl] }),
        ],
      }),
      priceEl,
    ],
  });

  // Maksimal 3 metadata pill bersih (1-to-3 rule) + indikator rice cooker khusus menu masak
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
      riceCookerOk ? createBadge('Bisa Rice Cooker', 'sky') : null,
    ],
  });

  const divider = createEl('div', { className: 'my-3 border-t border-dashed border-slate-200' });

  const leftAction = createEl('div', {
    className: 'flex flex-wrap items-center gap-1',
    children: [
      createEl('button', {
        className:
          'ui-tactile inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-bold text-emerald-700 hover:bg-emerald-50 cursor-pointer',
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
              'ui-tactile inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900',
            attrs: { href: './lokasi.html' },
            children: [createLucideIcon(MapPin, { size: 13 }), COPY.actions.whereToBuy],
          })
        : null,
    ],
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
