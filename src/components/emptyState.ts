import { RefreshCw, Soup, WifiOff } from 'lucide';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon } from '../lib/dom';
import { createButton } from './button';

export interface EmptyStateOptions {
  variant?: 'empty' | 'error';
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * State kosong dan state error jaringan yang ramah dengan tombol `"Coba lagi"`.
 */
export function createEmptyState(options: EmptyStateOptions = {}): HTMLElement {
  const isError = options.variant === 'error';
  const iconNode = isError ? WifiOff : Soup;

  const iconCircle = createEl('div', {
    className: isError
      ? 'mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-[1.5px] border-slate-900 bg-amber-100 text-amber-800'
      : 'mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-[1.5px] border-slate-900 bg-emerald-100 text-emerald-700',
    children: [createLucideIcon(iconNode, { size: 26 })],
  });

  const titleEl = createEl('h2', {
    className: 'mt-4 text-lg font-bold text-slate-900',
    text: options.title ?? (isError ? COPY.states.offlineTitle : COPY.states.emptyTitle),
  });

  const descEl = createEl('p', {
    className: 'mt-1.5 text-sm text-slate-600',
    text:
      options.description ?? (isError ? COPY.states.offlineSubtitle : COPY.states.emptySubtitle),
  });

  const actionBtn = options.onAction
    ? createEl('div', {
        className: 'mt-5 flex justify-center',
        children: [
          createButton({
            label: options.actionLabel ?? COPY.actions.retry,
            variant: isError ? 'accent' : 'secondary',
            icon: isError ? RefreshCw : undefined,
            onClick: () => options.onAction?.(),
          }),
        ],
      })
    : null;

  return createEl('section', {
    className: 'sketch-border rounded-2xl bg-white p-6 text-center',
    attrs: isError ? { role: 'alert' } : undefined,
    children: [iconCircle, titleEl, descEl, actionBtn],
  });
}
