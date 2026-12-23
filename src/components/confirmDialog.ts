import { AlertTriangle, HelpCircle, X } from 'lucide';
import { createEl, createLucideIcon } from '../lib/dom';
import { createButton } from './button';

export interface ConfirmDialogOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
}

/**
 * Dialog konfirmasi aksesibel (`role="alertdialog"`) standar industri untuk aksi berisiko:
 * logout, hapus catatan makan, hapus data admin, reset demo, atau batal form terisi.
 */
export function showConfirmDialog(options: ConfirmDialogOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const isDanger = options.variant === 'danger';
    const prevOverflow = document.body.style.overflow;

    const cleanup = (result: boolean): void => {
      document.removeEventListener('keydown', onKeyDown);
      backdrop.remove();
      document.body.style.overflow = prevOverflow;
      resolve(result);
    };

    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cleanup(false);
      }
    };

    const closeBtn = createEl('button', {
      className:
        'ui-tactile inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer',
      attrs: { type: 'button', 'aria-label': 'Tutup dialog' },
      children: [createLucideIcon(X, { size: 16 })],
      on: { click: () => cleanup(false) },
    });

    const cancelBtn = createButton({
      label: options.cancelLabel ?? 'Batal',
      variant: 'secondary',
      fullWidth: true,
      onClick: () => cleanup(false),
    });

    const confirmBtn = createButton({
      label: options.confirmLabel ?? 'Ya, lanjutkan',
      variant: isDanger ? 'danger' : 'primary',
      fullWidth: true,
      onClick: () => cleanup(true),
    });

    const iconBox = createEl('span', {
      className: isDanger
        ? 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-slate-900 bg-red-100 text-red-700'
        : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-slate-900 bg-emerald-100 text-emerald-700',
      children: [createLucideIcon(isDanger ? AlertTriangle : HelpCircle, { size: 20 })],
    });

    const card = createEl('div', {
      className:
        'anim-sheet-up relative w-full max-w-sm rounded-3xl border-[1.5px] border-slate-900 bg-white p-6 shadow-2xl',
      attrs: {
        role: 'alertdialog',
        'aria-modal': 'true',
        'aria-labelledby': 'confirm-dialog-title',
        'aria-describedby': 'confirm-dialog-desc',
      },
      children: [
        createEl('div', {
          className: 'flex items-start justify-between gap-3',
          children: [
            createEl('div', {
              className: 'flex items-center gap-3',
              children: [
                iconBox,
                createEl('h2', {
                  id: 'confirm-dialog-title',
                  className: 'text-base font-extrabold leading-snug text-slate-900',
                  text: options.title,
                }),
              ],
            }),
            closeBtn,
          ],
        }),
        createEl('p', {
          id: 'confirm-dialog-desc',
          className: 'mt-3 text-xs leading-relaxed text-slate-600',
          text: options.description,
        }),
        createEl('div', {
          className: 'mt-5 grid grid-cols-2 gap-2.5',
          children: [cancelBtn, confirmBtn],
        }),
      ],
    });

    const backdrop = createEl('div', {
      className:
        'anim-backdrop-in fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-[1px]',
      on: {
        click: (e) => {
          if (e.target === backdrop) cleanup(false);
        },
      },
      children: [card],
    });

    document.body.style.overflow = 'hidden';
    document.body.appendChild(backdrop);
    document.addEventListener('keydown', onKeyDown);
    cancelBtn.focus();
  });
}
