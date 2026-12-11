import type { IconNode } from 'lucide';
import { createEl, createLucideIcon } from '../lib/dom';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost';

export interface ButtonOptions {
  label: string;
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  icon?: IconNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  onClick?: (event: MouseEvent) => void;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  // Tombol primer memakai emerald-700 (#047857) agar teks putih lolos WCAG AA (5.48:1)
  primary: 'sketch-press bg-emerald-700 text-white hover:bg-emerald-800',
  // Tombol aksen amber-500 (#F59E0B) WAJIB teks gelap slate-900 (8.31:1)
  accent: 'sketch-press bg-amber-500 text-slate-900 hover:bg-amber-400',
  secondary: 'sketch-press bg-white text-slate-900 hover:bg-slate-50',
  ghost: 'border border-transparent bg-transparent text-emerald-700 hover:bg-emerald-50',
};

/**
 * Membuat tombol aksesibel minimal tinggi 44px dengan gaya Sketchy NgekosSehat.
 */
export function createButton(options: ButtonOptions): HTMLButtonElement {
  const variant = options.variant ?? 'primary';
  const classes = [
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIANT_CLASSES[variant],
    options.fullWidth ? 'w-full' : '',
    options.className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const iconEl = options.icon ? createLucideIcon(options.icon, { size: 18 }) : null;
  const labelEl = createEl('span', { text: options.label });
  const children = options.iconPosition === 'right' ? [labelEl, iconEl] : [iconEl, labelEl];

  const button = createEl('button', {
    className: classes,
    attrs: {
      type: options.type ?? 'button',
      disabled: options.disabled ? true : undefined,
      'aria-label': options.ariaLabel,
    },
    children,
  });

  if (options.onClick) {
    button.addEventListener('click', options.onClick);
  }

  return button;
}
