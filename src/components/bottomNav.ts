import { House, MapPin, ShieldCheck, User, Utensils, Wallet, type IconNode } from 'lucide';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon } from '../lib/dom';

export type NavTabKey = keyof typeof COPY.nav;

const TAB_ICONS: Record<NavTabKey, IconNode> = {
  beranda: House,
  paket: Utensils,
  budget: Wallet,
  lokasi: MapPin,
  profil: User,
  admin: ShieldCheck,
};

const TAB_ORDER: NavTabKey[] = ['beranda', 'paket', 'budget', 'lokasi', 'profil'];

/**
 * Navigasi bawah 5 tab sesuai Figma (`Beranda`, `Paket`, `Budget`, `Lokasi`, `Profil`).
 * Menggunakan elemen semantik `<nav>` dan `aria-current="page"` pada tab aktif.
 */
export function createBottomNav(activeTab: NavTabKey): HTMLElement {
  const items = TAB_ORDER.map((tabKey) => {
    const config = COPY.nav[tabKey];
    const isActive = tabKey === activeTab;

    const iconWrap = createEl('span', {
      className: isActive
        ? 'flex h-8 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700'
        : 'flex h-8 w-12 items-center justify-center rounded-full text-slate-500',
      children: [createLucideIcon(TAB_ICONS[tabKey], { size: 20 })],
    });

    const labelEl = createEl('span', {
      className: isActive
        ? 'text-[11px] font-bold text-emerald-700'
        : 'text-[11px] font-medium text-slate-600',
      text: config.label,
    });

    return createEl('a', {
      className:
        'flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 py-1.5',
      attrs: {
        href: config.href,
        'aria-current': isActive ? 'page' : undefined,
      },
      children: [iconWrap, labelEl],
    });
  });

  return createEl('nav', {
    className:
      'fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90',
    attrs: { 'aria-label': 'Navigasi utama' },
    children: [
      createEl('div', {
        className: 'mx-auto flex max-w-md items-center justify-around px-2',
        children: items,
      }),
    ],
  });
}
