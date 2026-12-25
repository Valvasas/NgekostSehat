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

const MOBILE_LABELS: Record<NavTabKey, string> = {
  beranda: 'Racik',
  paket: 'Piringku',
  budget: 'Jurnal',
  lokasi: 'Pasar',
  profil: 'Profil',
  admin: 'Admin',
};

const TAB_ORDER: NavTabKey[] = ['beranda', 'paket', 'budget', 'lokasi', 'profil'];

/**
 * Navigasi bawah 5 tab ergonomis untuk smartphone (`360px+`) dengan `pb-safe`
 * dan kontras aktif tinggi.
 */
export function createBottomNav(activeTab: NavTabKey): HTMLElement {
  const items = TAB_ORDER.map((tabKey) => {
    const config = COPY.nav[tabKey];
    const isActive = tabKey === activeTab;

    const iconWrap = createEl('span', {
      className: isActive
        ? 'flex h-8 w-12 items-center justify-center rounded-full border border-emerald-700/35 bg-emerald-100 text-emerald-900'
        : 'flex h-8 w-12 items-center justify-center rounded-full text-slate-500',
      children: [createLucideIcon(TAB_ICONS[tabKey], { size: 19 })],
    });

    const labelEl = createEl('span', {
      className: isActive
        ? 'text-[10px] font-extrabold text-emerald-900'
        : 'text-[10px] font-semibold text-slate-600',
      text: MOBILE_LABELS[tabKey],
    });

    return createEl('a', {
      className:
        'ui-tactile flex min-h-12 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 py-1.5',
      attrs: {
        href: config.href,
        'aria-current': isActive ? 'page' : undefined,
      },
      children: [iconWrap, labelEl],
    });
  });

  return createEl('nav', {
    className:
      'pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#E4DDD0] bg-[#FAF8F5]/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(15,23,42,0.06)]',
    attrs: { 'aria-label': 'Navigasi utama' },
    children: [
      createEl('div', {
        className: 'mx-auto flex max-w-md items-center justify-around px-1.5',
        children: items,
      }),
    ],
  });
}
