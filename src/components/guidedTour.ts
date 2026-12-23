import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { safeStorageGet, safeStorageSet } from '../lib/storage';
import { createButton } from './button';
import { createSiNasiIllustration } from './illustrations';

export interface TourStep {
  selector?: string;
  title: string;
  description: string;
  tip?: string;
}

export interface GuidedTourOptions {
  storageKey: string;
  steps: TourStep[];
  force?: boolean;
  onFinish?: () => void;
}

/**
 * Guiding Host interaktif "Si Nasi" ala pengguna baru (Product Walkthrough).
 * Menyorot elemen nyata di layar dengan ring highlight, scroll otomatis, indikator langkah,
 * serta dukungan penuh keyboard (`ArrowRight`, `ArrowLeft`, `Escape`).
 */
export function startGuidedTour(options: GuidedTourOptions): void {
  if (options.steps.length === 0) return;
  if (!options.force && safeStorageGet(options.storageKey, 'local') === '1') {
    return;
  }

  let current = 0;
  let highlightedEl: HTMLElement | null = null;

  const clearHighlight = (): void => {
    if (highlightedEl) {
      highlightedEl.classList.remove(
        'relative',
        'z-[61]',
        'ring-4',
        'ring-amber-400',
        'ring-offset-2',
        'rounded-2xl',
      );
      highlightedEl = null;
    }
  };

  const overlay = createEl('div', {
    className:
      'anim-backdrop-in fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/50 p-4 sm:items-end sm:justify-end sm:p-6',
    attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Panduan interaktif Si Nasi' },
  });

  const finish = (): void => {
    clearHighlight();
    document.removeEventListener('keydown', onKeyDown);
    overlay.remove();
    safeStorageSet(options.storageKey, '1', 'local');
    options.onFinish?.();
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      e.preventDefault();
      finish();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (current < options.steps.length - 1) {
        current += 1;
        renderStep();
      } else {
        finish();
      }
    } else if (e.key === 'ArrowLeft' && current > 0) {
      e.preventDefault();
      current -= 1;
      renderStep();
    }
  };

  const renderStep = (): void => {
    clearHighlight();
    const step = options.steps[current];
    if (!step) return;

    if (step.selector) {
      const target = document.querySelector(step.selector) as HTMLElement | null;
      if (target) {
        highlightedEl = target;
        target.classList.add(
          'relative',
          'z-[61]',
          'ring-4',
          'ring-amber-400',
          'ring-offset-2',
          'rounded-2xl',
        );
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    const isLast = current === options.steps.length - 1;

    const closeBtn = createEl('button', {
      className:
        'ui-tactile inline-flex min-h-9 min-w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer',
      attrs: { type: 'button', 'aria-label': 'Lewati panduan' },
      children: [createLucideIcon(X, { size: 15 })],
      on: { click: finish },
    });

    const dots = createEl('div', {
      className: 'flex items-center gap-1.5',
      children: options.steps.map((_, idx) =>
        createEl('span', {
          className:
            'h-2 rounded-full transition-all duration-150 ' +
            (idx === current ? 'w-6 bg-emerald-700' : 'w-2 bg-slate-300'),
        }),
      ),
    });

    const card = createEl('div', {
      className:
        'anim-sheet-up sketch-card-amber relative z-[62] w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl',
      children: [
        createEl('div', {
          className: 'flex items-start justify-between gap-3',
          children: [
            createEl('div', {
              className: 'flex items-center gap-3',
              children: [
                createSiNasiIllustration(52),
                createEl('div', {
                  children: [
                    createEl('p', {
                      className:
                        'inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.06em] text-emerald-700',
                      children: [
                        createLucideIcon(Sparkles, { size: 12 }),
                        `Panduan Si Nasi · ${current + 1}/${options.steps.length}`,
                      ],
                    }),
                    createEl('h2', {
                      className: 'mt-0.5 text-base font-extrabold text-slate-900',
                      text: step.title,
                    }),
                  ],
                }),
              ],
            }),
            closeBtn,
          ],
        }),
        createEl('p', {
          className: 'mt-3 text-xs leading-relaxed text-slate-600',
          text: step.description,
        }),
        step.tip
          ? createEl('p', {
              className:
                'mt-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900',
              text: `Tip: ${step.tip}`,
            })
          : null,
        createEl('div', {
          className: 'mt-4 flex items-center justify-between gap-3',
          children: [
            dots,
            createEl('div', {
              className: 'flex items-center gap-2',
              children: [
                current > 0
                  ? createButton({
                      label: 'Kembali',
                      variant: 'secondary',
                      icon: ArrowLeft,
                      onClick: () => {
                        current -= 1;
                        renderStep();
                      },
                    })
                  : createEl('button', {
                      className:
                        'ui-tactile min-h-10 px-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer',
                      attrs: { type: 'button' },
                      text: 'Lewati',
                      on: { click: finish },
                    }),
                createButton({
                  label: isLast ? 'Mulai Racik!' : 'Lanjut',
                  variant: isLast ? 'accent' : 'primary',
                  icon: ArrowRight,
                  iconPosition: 'right',
                  onClick: () => {
                    if (isLast) finish();
                    else {
                      current += 1;
                      renderStep();
                    }
                  },
                }),
              ],
            }),
          ],
        }),
      ],
    });

    replaceContent(overlay, [card]);
  };

  document.body.appendChild(overlay);
  document.addEventListener('keydown', onKeyDown);
  renderStep();
}
