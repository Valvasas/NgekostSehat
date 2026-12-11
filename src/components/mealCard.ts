import { Check, ChevronRight, Flame, Moon, RefreshCw, Sun, Sunrise, Utensils } from 'lucide';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon } from '../lib/dom';
import { formatKalori, formatRupiah } from '../lib/format';
import type { PlannedMenuSlot, PlanSlotType } from '../types/domain';
import { createBadge, createVerificationBadge } from './badge';

export interface MealCardOptions {
  slotData: PlannedMenuSlot;
  isEaten?: boolean;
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
 * Kartu Menu Inti (`F-02`) sesuai komponen Figma `CARD / MEAL`.
 * Menampilkan alokasi budget, nama menu, harga, pill kalori & protein,
 * badge jujur `Data contoh` bila belum diverifikasi survei, serta tombol aksi ≥44px.
 */
export function createMealCard(options: MealCardOptions): HTMLElement {
  const { slotData } = options;
  const { menu, slot, allocatedBudgetIdr, effectivePriceIdr } = slotData;
  const isEaten = Boolean(options.isEaten);

  const slotIconBadge = createEl('div', {
    className:
      'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-slate-900 bg-emerald-50 text-emerald-700',
    children: [createLucideIcon(SLOT_ICONS[slot], { size: 20 })],
  });

  const overlineEl = createEl('p', {
    className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
    text: `${COPY.mealSlotLabels[slot]} · Alokasi ${formatRupiah(allocatedBudgetIdr)}`,
  });

  const titleEl = createEl('h3', {
    className: 'mt-0.5 text-base font-bold leading-snug text-slate-900',
    text: menu.name,
  });

  const priceEl = createEl('p', {
    className: 'shrink-0 text-base font-extrabold text-slate-900 tabular-nums',
    text: formatRupiah(effectivePriceIdr),
  });

  const headerRow = createEl('div', {
    className: 'flex items-start justify-between gap-3',
    children: [
      createEl('div', {
        className: 'flex items-start gap-3 min-w-0',
        children: [
          slotIconBadge,
          createEl('div', { className: 'min-w-0', children: [overlineEl, titleEl] }),
        ],
      }),
      priceEl,
    ],
  });

  // Pill metadata nutrisi & mode masak
  const kcalPill = createEl('span', {
    className:
      'inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 tabular-nums',
    children: [createLucideIcon(Flame, { size: 13 }), formatKalori(menu.kcal)],
  });

  const proteinPill = createEl('span', {
    className:
      'inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 tabular-nums',
    children: [createLucideIcon(Utensils, { size: 13 }), `${Math.round(menu.proteinG)} g protein`],
  });

  const modeLabel = menu.tags.includes('beli_jadi')
    ? COPY.badges.beliJadi
    : COPY.badges.masakSendiri;
  const modePill = createBadge(modeLabel, 'neutral');
  const verifiedBadge = createVerificationBadge(menu.verified);
  const noodleBadge = menu.isInstantNoodle ? createBadge(COPY.badges.instantNoodle, 'sky') : null;

  const pillsRow = createEl('div', {
    className: 'mt-3 flex flex-wrap items-center gap-1.5',
    children: [kcalPill, proteinPill, modePill, verifiedBadge, noodleBadge],
  });

  const divider = createEl('div', {
    className: 'my-3 border-t border-dashed border-slate-200',
  });

  const recipeBtn = createEl('button', {
    className:
      'inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-bold text-emerald-700 hover:bg-emerald-50',
    attrs: { type: 'button' },
    children: [COPY.actions.seeRecipe, createLucideIcon(ChevronRight, { size: 16 })],
    on: {
      click: () => options.onSeeRecipe?.(slotData),
    },
  });

  const swapBtn = createEl('button', {
    className:
      'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-[1.5px] border-slate-900 bg-white text-slate-900 hover:bg-slate-50',
    attrs: {
      type: 'button',
      'aria-label': `${COPY.actions.swapMenu} ${COPY.mealSlotLabels[slot]}`,
      title: COPY.actions.swapMenu,
    },
    children: [createLucideIcon(RefreshCw, { size: 16 })],
    on: {
      click: () => options.onSwapMenu?.(slot),
    },
  });

  const eatBtn = createEl('button', {
    className: isEaten
      ? 'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-emerald-700 bg-emerald-100 px-3.5 py-2 text-sm font-bold text-emerald-800'
      : 'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-slate-900 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 hover:bg-slate-50',
    attrs: {
      type: 'button',
      'aria-pressed': String(isEaten),
    },
    children: [
      createLucideIcon(Check, { size: 16 }),
      isEaten ? COPY.actions.alreadyEaten : COPY.actions.markEaten,
    ],
    on: {
      click: () => options.onToggleEaten?.(slotData, !isEaten),
    },
  });

  const actionRow = createEl('div', {
    className: 'flex flex-wrap items-center justify-between gap-2',
    children: [
      recipeBtn,
      createEl('div', { className: 'flex items-center gap-2', children: [swapBtn, eatBtn] }),
    ],
  });

  return createEl('article', {
    className: 'sketch-card-emerald rounded-2xl bg-white p-4',
    children: [headerRow, pillsRow, divider, actionRow],
  });
}
