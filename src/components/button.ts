import { LoaderCircle, type IconNode } from 'lucide';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'danger' | 'ghost';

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

export interface ManagedButton extends HTMLButtonElement {
  setLoading: (loading: boolean, loadingLabel?: string) => void;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  // Tombol primer memakai emerald-700 (#047857) agar teks putih lolos WCAG AA (5.48:1)
  primary: 'sketch-press bg-emerald-700 text-white hover:bg-emerald-800',
  // Tombol aksen amber-500 (#F59E0B) WAJIB teks gelap slate-900 (8.31:1)
  accent: 'sketch-press bg-amber-500 text-slate-900 hover:bg-amber-400',
  secondary: 'sketch-press bg-white text-slate-900 hover:bg-slate-50',
  danger: 'sketch-press bg-red-600 text-white hover:bg-red-700',
  ghost: 'ui-tactile border border-transparent bg-transparent text-emerald-700 hover:bg-emerald-50',
};

/**
 * Tombol aksesibel 8-state (default, hover, focus-visible, active scale, disabled, loading spinner).
 */
export function createButton(options: ButtonOptions): ManagedButton {
  const variant = options.variant ?? 'primary';
  const classes = [
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap select-none cursor-pointer',
    'disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none',
    VARIANT_CLASSES[variant],
    options.fullWidth ? 'w-full' : '',
    options.className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const renderInner = (loading: boolean, text: string) => {
    const iconEl = loading
      ? createLucideIcon(LoaderCircle, { size: 16, className: 'shrink-0 anim-spin' })
      : options.icon
        ? createLucideIcon(options.icon, { size: 16 })
        : null;
    const labelEl = createEl('span', { text });
    return options.iconPosition === 'right' && !loading ? [labelEl, iconEl] : [iconEl, labelEl];
  };

  const button = createEl('button', {
    className: classes,
    attrs: {
      type: options.type ?? 'button',
      disabled: options.disabled ? true : undefined,
      'aria-label': options.ariaLabel,
    },
    children: renderInner(false, options.label),
  }) as ManagedButton;

  button.setLoading = (loading: boolean, loadingLabel?: string) => {
    button.disabled = loading;
    button.setAttribute('aria-busy', String(loading));
    replaceContent(
      button,
      renderInner(loading, loading ? (loadingLabel ?? options.label) : options.label),
    );
  };

  if (options.onClick) {
    button.addEventListener('click', options.onClick);
  }

  return button;
}
