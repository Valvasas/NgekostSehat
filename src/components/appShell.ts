import {
  Download,
  House,
  LogOut,
  MapPin,
  ShieldCheck,
  User,
  Utensils,
  Wallet,
  WifiOff,
  type IconNode,
} from 'lucide';
import { fetchPendingModerationCount } from '../api/admin';
import { getCurrentUser, isDemoFallbackMode, signOut } from '../api/auth';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon } from '../lib/dom';
import {
  canInstallPwa,
  initPwa,
  isBrowserOnline,
  onNetworkStatusChange,
  onPwaInstallChange,
  promptPwaInstall,
} from '../lib/pwa';
import { navigateTo } from '../lib/storage';
import { createBottomNav, type NavTabKey } from './bottomNav';
import { showConfirmDialog } from './confirmDialog';
import { createSiNasiIllustration } from './illustrations';
import { showToast } from './toast';

export interface AppShellOptions {
  activeTab: NavTabKey;
  title: string;
  subtitle?: string;
  backHref?: string;
  headerAction?: HTMLElement | null;
  content: HTMLElement | HTMLElement[];
}

const SIDEBAR_ITEMS: Array<{
  key: NavTabKey;
  label: string;
  href: string;
  icon: IconNode;
}> = [
  { key: 'beranda', label: 'Beranda & Paket', href: './beranda.html', icon: House },
  { key: 'budget', label: 'Dashboard Gizi', href: './dashboard.html', icon: Wallet },
  { key: 'lokasi', label: 'Lokasi & Harga Pangan', href: './lokasi.html', icon: MapPin },
  { key: 'profil', label: 'Profil Gizi', href: './profil-gizi.html', icon: User },
  { key: 'admin', label: 'Panel Admin', href: './admin.html', icon: ShieldCheck },
];

/**
 * Responsive Industry-Standard App Shell:
 * - Desktop (`>= lg`): Sidebar kiri tetap 248px + Page Header bersih + workspace luas
 * - Mobile (`< lg`): Header atas ringkas + konten + BottomNav 5-tab khas Figma
 */
export function createAppShell(options: AppShellOptions): HTMLElement {
  initPwa();

  const pendingCounterBadge = createEl('span', {
    className:
      'hidden rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900 tabular-nums',
  });

  const offlineBadge = createEl('span', {
    className:
      (isBrowserOnline() ? 'hidden ' : 'inline-flex ') +
      'items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900',
    children: [createLucideIcon(WifiOff, { size: 12 }), 'Mode Offline'],
  });

  onNetworkStatusChange((online) => {
    offlineBadge.className =
      (online ? 'hidden ' : 'inline-flex ') +
      'items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900';
    showToast({
      message: online
        ? 'Koneksi kembali aktif — seluruh data siap disinkronkan.'
        : 'Kamu sedang offline. Resep, foto & daftar belanja lokal tetap bisa dibuka!',
    });
  });

  const handleInstallClick = async (): Promise<void> => {
    if (canInstallPwa()) {
      const outcome = await promptPwaInstall();
      if (outcome === 'accepted') {
        showToast({ message: 'NgekosSehat berhasil dipasang di perangkatmu!' });
      }
      return;
    }
    showToast({
      message:
        'Mode offline siap! Lewat menu browser (⋮ / Bagikan), pilih "Install NgekosSehat" atau "Tambahkan ke Layar Utama".',
    });
  };

  const sidebarInstallLabel = createEl('span', {
    text: canInstallPwa() ? 'Pasang Aplikasi' : 'Siap Offline (PWA)',
  });

  const sidebarInstallBtn = createEl('button', {
    className:
      'ui-tactile mb-2.5 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer',
    attrs: { type: 'button', title: 'Pasang NgekosSehat ke layar utama agar cepat dibuka offline' },
    children: [createLucideIcon(Download, { size: 14 }), sidebarInstallLabel],
    on: { click: () => void handleInstallClick() },
  });

  onPwaInstallChange((available) => {
    sidebarInstallLabel.textContent = available ? 'Pasang Aplikasi' : 'Siap Offline (PWA)';
  });

  const userNameEl = createEl('p', {
    className: 'truncate text-xs font-bold text-slate-900',
    text: 'Memuat akun...',
  });
  const userRoleEl = createEl('p', {
    className: 'truncate text-[11px] text-slate-500',
    text: isDemoFallbackMode() ? 'Penyimpanan perangkat aktif' : 'Tersinkron ke cloud',
  });
  const userInitialEl = createEl('span', {
    className:
      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-emerald-50 text-xs font-extrabold text-emerald-800',
    text: 'N',
  });

  void getCurrentUser().then((res) => {
    const user = res.data;
    if (user) {
      const display = user.displayName || user.email;
      userNameEl.textContent = display;
      userInitialEl.textContent = display.charAt(0).toUpperCase();
      const roleLabel = user.role === 'admin' ? 'Admin Verifikator' : 'Anak Kost';
      userRoleEl.textContent = isDemoFallbackMode() ? `${roleLabel} · Lokal` : roleLabel;
    } else {
      userNameEl.textContent = 'Belum masuk';
      userRoleEl.textContent = 'Klik untuk masuk akun';
    }
  });

  const refreshPendingBadge = () => {
    void fetchPendingModerationCount().then((count) => {
      if (count > 0) {
        pendingCounterBadge.textContent = String(count);
        pendingCounterBadge.className =
          'rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900 tabular-nums';
      } else {
        pendingCounterBadge.textContent = '';
        pendingCounterBadge.className =
          'hidden rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900 tabular-nums';
      }
    });
  };

  refreshPendingBadge();
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('ngekossehat:places-updated', refreshPendingBadge);
  }

  const sidebarNav = createEl('nav', {
    className: 'mt-6 flex-1 space-y-1',
    attrs: { 'aria-label': 'Navigasi sidebar' },
    children: SIDEBAR_ITEMS.map((item) => {
      const isActive =
        options.activeTab === item.key || (options.activeTab === 'paket' && item.key === 'beranda');

      return createEl('a', {
        className:
          'ui-tactile flex min-h-11 items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm ' +
          (isActive
            ? 'border border-emerald-200 bg-emerald-50 font-bold text-emerald-800'
            : 'border border-transparent font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900'),
        attrs: {
          href: item.href,
          'aria-current': isActive ? 'page' : undefined,
        },
        children: [
          createEl('span', {
            className: 'flex items-center gap-2.5',
            children: [
              createLucideIcon(item.icon, {
                size: 18,
                className: isActive ? 'text-emerald-700' : 'text-slate-500',
              }),
              item.label,
            ],
          }),
          item.key === 'admin' ? pendingCounterBadge : null,
        ],
      });
    }),
  });

  const sidebar = createEl('aside', {
    className:
      'hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white lg:px-4 lg:py-5',
    children: [
      createEl('a', {
        className: 'flex min-h-11 items-center gap-2.5 rounded-xl px-1.5',
        attrs: { href: './index.html' },
        children: [
          createSiNasiIllustration(34),
          createEl('div', {
            children: [
              createEl('p', {
                className: 'text-base font-extrabold tracking-tight text-slate-900',
                text: COPY.brand.name,
              }),
              createEl('p', {
                className: 'text-[11px] font-medium text-slate-500',
                text: 'Kawan Sepiring · Acuan Indramayu',
              }),
            ],
          }),
        ],
      }),
      sidebarNav,
      createEl('div', {
        className: 'mt-4 border-t border-slate-200 pt-3',
        children: [
          sidebarInstallBtn,
          createEl('div', {
            className: 'flex items-center gap-2 rounded-xl bg-slate-50 p-2',
            children: [
              createEl('a', {
                className:
                  'ui-tactile flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 hover:bg-white',
                attrs: { href: './profil-gizi.html', title: 'Buka Profil Gizi' },
                children: [
                  userInitialEl,
                  createEl('div', {
                    className: 'min-w-0 flex-1',
                    children: [userNameEl, userRoleEl],
                  }),
                ],
              }),
              createEl('button', {
                className:
                  'ui-tactile inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-red-600 cursor-pointer',
                attrs: { type: 'button', 'aria-label': 'Keluar akun', title: 'Keluar akun' },
                children: [createLucideIcon(LogOut, { size: 16 })],
                on: {
                  click: async () => {
                    const ok = await showConfirmDialog({
                      title: 'Yakin mau keluar akun?',
                      description:
                        'Sesi aktifmu akan ditutup. Tenang, catatan makan dan profil gizimu tetap aman tersimpan.',
                      confirmLabel: 'Ya, keluar',
                      cancelLabel: 'Tetap di sini',
                      variant: 'danger',
                    });
                    if (!ok) return;
                    await signOut();
                    navigateTo('./masuk.html');
                  },
                },
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const mobileBrandLink = createEl('a', {
    className: 'inline-flex min-h-11 items-center gap-2 lg:hidden',
    attrs: { href: options.backHref ?? './index.html', 'aria-label': COPY.brand.name },
    children: [createSiNasiIllustration(30)],
  });

  const mobileInstallBtn = createEl('button', {
    className:
      'ui-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 lg:hidden cursor-pointer',
    attrs: { type: 'button', 'aria-label': 'Pasang aplikasi PWA', title: 'Pasang aplikasi (PWA)' },
    children: [createLucideIcon(Download, { size: 16 })],
    on: { click: () => void handleInstallClick() },
  });

  const pageHeader = createEl('header', {
    className:
      'sticky top-0 z-30 border-b border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8',
    children: [
      createEl('div', {
        className: 'mx-auto flex max-w-6xl items-center justify-between gap-3',
        children: [
          createEl('div', {
            className: 'flex min-w-0 items-center gap-2.5',
            children: [
              mobileBrandLink,
              createEl('div', {
                className: 'min-w-0',
                children: [
                  createEl('h1', {
                    className:
                      'truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-xl',
                    text: options.title,
                  }),
                  options.subtitle
                    ? createEl('p', {
                        className: 'hidden truncate text-xs font-medium text-slate-600 sm:block',
                        text: options.subtitle,
                      })
                    : null,
                ],
              }),
            ],
          }),
          createEl('div', {
            className: 'flex shrink-0 items-center gap-2',
            children: [
              offlineBadge,
              mobileInstallBtn,
              options.headerAction ??
                createEl('a', {
                  className:
                    'ui-tactile hidden min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:inline-flex lg:hidden',
                  attrs: { href: './admin.html' },
                  children: [createLucideIcon(ShieldCheck, { size: 15 }), 'Admin'],
                }),
            ],
          }),
        ],
      }),
    ],
  });

  const contentNodes = Array.isArray(options.content) ? options.content : [options.content];

  const mainArea = createEl('div', {
    className: 'mx-auto w-full max-w-6xl px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:pb-12',
    children: contentNodes,
  });

  const rightColumn = createEl('div', {
    className: 'flex min-h-screen min-w-0 flex-1 flex-col',
    children: [pageHeader, mainArea],
  });

  const mobileNav = createEl('div', {
    className: 'lg:hidden',
    children: [createBottomNav(options.activeTab === 'admin' ? 'profil' : options.activeTab)],
  });

  return createEl('div', {
    className: 'flex min-h-screen bg-slate-50',
    children: [sidebar, rightColumn, mobileNav],
  });
}

// Re-export utilitas kecil agar halaman admin tidak duplikat ikon
export { Utensils };
