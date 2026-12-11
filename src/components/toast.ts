import { Check } from 'lucide';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon } from '../lib/dom';

export interface ToastOptions {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

let activeToastContainer: HTMLDivElement | null = null;
let dismissTimer: number | undefined;

/**
 * Menampilkan snackbar/toast gelap sesuai komponen Style Guide Figma dengan `aria-live="polite"`.
 */
export function showToast(options: ToastOptions): void {
  if (dismissTimer !== undefined) {
    window.clearTimeout(dismissTimer);
    dismissTimer = undefined;
  }

  if (!activeToastContainer) {
    activeToastContainer = createEl('div', {
      className:
        'fixed inset-x-0 bottom-20 z-50 mx-auto flex max-w-md justify-center px-4 pointer-events-none',
      attrs: {
        role: 'status',
        'aria-live': 'polite',
      },
    });
    document.body.appendChild(activeToastContainer);
  }

  const iconWrap = createEl('span', {
    className:
      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white',
    children: [createLucideIcon(Check, { size: 14 })],
  });

  const textEl = createEl('p', {
    className: 'flex-1 text-sm font-medium text-white',
    text: options.message,
  });

  const actionBtn = options.onAction
    ? createEl('button', {
        className: 'min-h-11 px-2 text-sm font-bold text-amber-400 hover:text-amber-300',
        attrs: { type: 'button' },
        text: options.actionLabel ?? COPY.actions.undo,
        on: {
          click: () => {
            options.onAction?.();
            dismissToast();
          },
        },
      })
    : null;

  const toastBox = createEl('div', {
    className:
      'pointer-events-auto flex w-full items-center gap-3 rounded-2xl bg-slate-900 px-4 py-2.5 text-white shadow-lg',
    children: [iconWrap, textEl, actionBtn],
  });

  activeToastContainer.replaceChildren(toastBox);

  const duration = options.durationMs ?? 4000;
  if (duration > 0) {
    dismissTimer = window.setTimeout(() => {
      dismissToast();
    }, duration);
  }
}

export function dismissToast(): void {
  if (dismissTimer !== undefined) {
    window.clearTimeout(dismissTimer);
    dismissTimer = undefined;
  }
  activeToastContainer?.replaceChildren();
}
