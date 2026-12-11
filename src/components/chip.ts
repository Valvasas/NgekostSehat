import { Check } from 'lucide';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';

export interface ChipOptions {
  label: string;
  active?: boolean;
  showCheckWhenActive?: boolean;
  onToggle?: (nextActive: boolean) => void;
}

/**
 * Chip filter/pilihan bergaya kapsul dengan target sentuh ≥44px dan status `aria-pressed`.
 */
export function createChip(options: ChipOptions): HTMLButtonElement {
  let isActive = Boolean(options.active);
  const showCheck = options.showCheckWhenActive ?? true;

  const button = createEl('button', {
    attrs: {
      type: 'button',
      'aria-pressed': String(isActive),
    },
  });

  const renderState = () => {
    button.setAttribute('aria-pressed', String(isActive));
    button.className = isActive
      ? 'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-emerald-600 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 transition-colors'
      : 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 transition-colors';

    const iconEl = isActive && showCheck ? createLucideIcon(Check, { size: 16 }) : null;
    const labelEl = createEl('span', { text: options.label });
    replaceContent(button, [iconEl, labelEl]);
  };

  renderState();

  button.addEventListener('click', () => {
    isActive = !isActive;
    renderState();
    options.onToggle?.(isActive);
  });

  return button;
}
