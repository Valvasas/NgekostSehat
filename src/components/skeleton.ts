import { createEl } from '../lib/dom';

/**
 * Komponen skeleton loading dengan `aria-busy="true"`.
 * Animasi otomatis berhenti bila user mengaktifkan `prefers-reduced-motion`.
 */
export function createSkeletonList(count = 3, label = 'Memuat data'): HTMLDivElement {
  const cards = Array.from({ length: count }, () =>
    createEl('div', {
      className: 'rounded-2xl border border-slate-200 bg-white p-4 animate-pulse',
      children: [
        createEl('div', { className: 'h-3 w-32 rounded bg-slate-200' }),
        createEl('div', { className: 'mt-2.5 h-5 w-4/5 rounded bg-slate-200' }),
        createEl('div', {
          className: 'mt-3 flex gap-2',
          children: [
            createEl('div', { className: 'h-6 w-20 rounded-full bg-slate-100' }),
            createEl('div', { className: 'h-6 w-24 rounded-full bg-slate-100' }),
          ],
        }),
      ],
    }),
  );

  return createEl('div', {
    className: 'space-y-3',
    attrs: {
      role: 'status',
      'aria-busy': 'true',
      'aria-label': label,
    },
    children: cards,
  });
}
