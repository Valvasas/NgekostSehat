import '../styles/main.css';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  Check,
  ChefHat,
  Compass,
  MapPin,
  Menu,
  ShieldCheck,
  Sparkles,
  Utensils,
  X,
} from 'lucide';
import { signInAsDemoAdmin, signInAsDemoJudge } from '../api/auth';
import { fetchFoodPrices } from '../api/foodPrices';
import {
  createBadge,
  createBuTiniAvatar,
  createButton,
  createCurvedStepArrowSvg,
  createImtBadge,
  createInputField,
  createLulusTanggalTuaStamp,
  createMiKritingIllustration,
  createRakaHeroIllustration,
  createSiNasiIllustration,
  createSketchUnderlineSvg,
  createStorySceneSvg,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { navigateTo } from '../lib/storage';
import { formatAngka, formatKalori, formatRupiah } from '../lib/format';
import { saveGuestDraft } from '../lib/guestDraft';
import { animateNumber, initScrollReveals, triggerErrorShake } from '../lib/motion';
import { initPwa } from '../lib/pwa';
import {
  calculateDailyBudget,
  calculateNutritionProfile,
  splitDailyBudget,
  splitDailyCalories,
} from '../services';
import type {
  ActivityLevel,
  FoodCommodityCategory,
  FoodPriceItem,
  ImtCategory,
  NutritionGoal,
  Sex,
} from '../types/domain';

const root = document.getElementById('app');

function createNavbar(): HTMLElement {
  let mobileMenuOpen = false;
  const links = [
    { label: 'Cerita Raka', href: '#cerita' },
    { label: 'Jurus', href: '#fitur' },
    { label: 'Kalkulator', href: '#kalkulator' },
    { label: 'Harga Pasar', href: '#harga-pangan' },
  ];

  const brandLink = createEl('a', {
    className: 'inline-flex min-h-11 items-center gap-2',
    attrs: { href: './index.html' },
    children: [
      createSiNasiIllustration(34),
      createEl('span', {
        className: 'text-lg font-extrabold tracking-tight text-slate-900',
        text: COPY.brand.name,
      }),
    ],
  });

  const navLinks = createEl('div', {
    className: 'hidden items-center gap-6 md:flex',
    children: links.map((item) =>
      createEl('a', {
        className: 'ui-tactile text-sm font-semibold text-slate-700 hover:text-emerald-700',
        attrs: { href: item.href },
        text: item.label,
      }),
    ),
  });

  const mobileDrawer = createEl('div', {
    className: 'hidden border-t border-slate-200 bg-white px-4 py-3 md:hidden',
    children: [
      createEl('div', {
        className: 'flex flex-col gap-1',
        children: [
          ...links.map((item) =>
            createEl('a', {
              className:
                'ui-tactile flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800',
              attrs: { href: item.href },
              text: item.label,
              on: {
                click: () => {
                  mobileMenuOpen = false;
                  syncMobileDrawer();
                },
              },
            }),
          ),
          createEl('a', {
            className:
              'ui-tactile mt-1 flex min-h-11 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900 hover:bg-slate-100',
            attrs: { href: './masuk.html' },
            text: 'Masuk / Daftar Akun',
          }),
        ],
      }),
    ],
  });

  const menuToggleBtn = createEl('button', {
    className:
      'ui-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 md:hidden cursor-pointer',
    attrs: { type: 'button', 'aria-label': 'Buka menu navigasi', 'aria-expanded': 'false' },
    children: [createLucideIcon(Menu, { size: 20 })],
    on: {
      click: () => {
        mobileMenuOpen = !mobileMenuOpen;
        syncMobileDrawer();
      },
    },
  });

  function syncMobileDrawer(): void {
    mobileDrawer.className = mobileMenuOpen
      ? 'border-t border-slate-200 bg-white px-4 py-3 md:hidden'
      : 'hidden border-t border-slate-200 bg-white px-4 py-3 md:hidden';
    menuToggleBtn.setAttribute('aria-expanded', String(mobileMenuOpen));
    replaceContent(menuToggleBtn, [createLucideIcon(mobileMenuOpen ? X : Menu, { size: 20 })]);
  }

  const authActions = createEl('div', {
    className: 'flex items-center gap-2',
    children: [
      createEl('a', {
        className:
          'ui-tactile hidden min-h-11 items-center rounded-xl px-3 text-sm font-bold text-slate-800 hover:bg-slate-100 sm:inline-flex',
        attrs: { href: './masuk.html' },
        text: 'Masuk',
      }),
      createButton({
        label: 'Mulai sekarang',
        variant: 'accent',
        icon: ArrowRight,
        iconPosition: 'right',
        onClick: () => {
          navigateTo('./onboarding.html');
        },
      }),
      menuToggleBtn,
    ],
  });

  return createEl('header', {
    className: 'sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur',
    children: [
      createEl('nav', {
        className: 'mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6',
        attrs: { 'aria-label': 'Navigasi utama landing' },
        children: [brandLink, navLinks, authActions],
      }),
      mobileDrawer,
    ],
  });
}

function createHeroSection(): HTMLElement {
  const overline = createEl('p', {
    className: 'anim-hero-1 text-xs font-semibold tracking-wide text-emerald-700',
    text: COPY.landing.heroOverline,
  });

  // H1 seragam tegas #0F172A dengan coretan tangan SVG (tanpa AI single-word color cliché)
  const titleEl = createEl('h1', {
    className:
      'anim-hero-1 mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-[52px]',
    children: [
      createEl('span', { className: 'block', text: COPY.landing.heroTitleLine1 }),
      createEl('span', {
        className: 'relative inline-block pb-2',
        children: [
          COPY.landing.heroTitleLine2,
          createEl('span', {
            className: 'pointer-events-none absolute inset-x-0 bottom-0',
            children: [createSketchUnderlineSvg('h-3.5 w-full')],
          }),
        ],
      }),
    ],
  });

  const descEl = createEl('p', {
    className: 'anim-hero-2 mt-4 max-w-[60ch] text-base leading-relaxed text-slate-600 sm:text-lg',
    text: COPY.landing.heroDesc,
  });

  const ctaRow = createEl('div', {
    className: 'anim-hero-3 mt-6 flex flex-wrap items-center gap-3',
    children: [
      createButton({
        label: COPY.landing.heroPrimaryCta,
        variant: 'accent',
        icon: ArrowRight,
        iconPosition: 'right',
        onClick: () => {
          navigateTo('./onboarding.html');
        },
      }),
      createButton({
        label: COPY.landing.heroSecondaryCta,
        variant: 'secondary',
        icon: Calculator,
        onClick: () => {
          document.getElementById('kalkulator')?.scrollIntoView({ behavior: 'smooth' });
        },
      }),
    ],
  });

  // Bar akses cepat demo yang tenang (tanpa kesan kaku)
  const demoBar = createEl('div', {
    className:
      'anim-hero-3 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-600',
    children: [
      createEl('span', { className: 'text-slate-500', text: 'Akses cepat demo:' }),
      createEl('button', {
        className:
          'ui-tactile inline-flex min-h-9 items-center gap-1.5 text-emerald-700 underline underline-offset-4 hover:text-emerald-900 cursor-pointer',
        attrs: { type: 'button' },
        children: [createLucideIcon(Sparkles, { size: 14 }), 'Demo Raka (Mahasiswa)'],
        on: {
          click: async () => {
            try {
              const res = await signInAsDemoJudge();
              if (res.data) navigateTo('./beranda.html');
              else showToast({ message: res.error ?? COPY.errors.unknown });
            } catch {
              showToast({ message: 'Gagal membuka akun demo. Silakan coba lagi.' });
            }
          },
        },
      }),
      createEl('button', {
        className:
          'ui-tactile inline-flex min-h-9 items-center gap-1.5 text-slate-800 underline underline-offset-4 hover:text-emerald-700 cursor-pointer',
        attrs: { type: 'button' },
        children: [createLucideIcon(ShieldCheck, { size: 14 }), 'Panel Admin Verifikator'],
        on: {
          click: async () => {
            try {
              const res = await signInAsDemoAdmin();
              if (res.data) navigateTo('./admin.html');
              else showToast({ message: res.error ?? COPY.errors.unknown });
            } catch {
              showToast({ message: 'Gagal membuka panel admin. Silakan coba lagi.' });
            }
          },
        },
      }),
    ],
  });

  const trustRow = createEl('ul', {
    className: 'anim-hero-3 mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600',
    children: [
      'Tanpa install aplikasi',
      'Acuan harga pasar nyata (default Indramayu)',
      'Gratis buat anak kost',
    ].map((text) =>
      createEl('li', {
        className: 'inline-flex items-center gap-1.5',
        children: [createLucideIcon(Check, { size: 14, className: 'text-emerald-600' }), text],
      }),
    ),
  });

  // Kartu ilustrasi Hero vektor SVG sesuai Figma (Raka + speech bubble Si Nasi + floating pill paket)
  const heroVisual = createEl('div', {
    className: 'anim-hero-2 sketch-card-emerald relative rounded-3xl bg-white p-6',
    children: [
      createEl('div', {
        className: 'flex items-center justify-between gap-2',
        children: [
          createEl('span', {
            className: 'font-hand text-3xl leading-none font-bold text-emerald-700',
            text: '“Udah makan bener belum?”',
          }),
          createBadge('Rp24rb · 3 piring', 'emerald'),
        ],
      }),
      createEl('div', {
        className: 'mt-4 flex flex-col items-center gap-4 sm:flex-row',
        children: [
          createRakaHeroIllustration(176),
          createEl('div', {
            className: 'flex-1 space-y-3',
            children: [
              createEl('div', {
                className: 'rounded-2xl border border-slate-200 bg-emerald-50 p-3.5',
                children: [
                  createEl('p', {
                    className: 'text-xs font-bold text-emerald-800',
                    text: COPY.characters.siNasi.name,
                  }),
                  createEl('p', {
                    className: 'mt-0.5 text-xs leading-relaxed text-slate-700',
                    text: COPY.landing.heroBubble,
                  }),
                ],
              }),
              createEl('div', {
                className: 'rounded-2xl border-[1.5px] border-slate-900 bg-white p-3.5',
                children: [
                  createEl('div', {
                    className:
                      'flex items-center justify-between text-xs font-bold text-slate-900 tabular-nums',
                    children: [
                      createEl('span', { text: 'Paket siap' }),
                      createEl('span', { className: 'text-emerald-700', text: '1.980 kkal' }),
                    ],
                  }),
                  createEl('p', {
                    className: 'mt-1 text-xs text-slate-600',
                    text: 'Telur dadar kangkung · Tongkol warteg · Tahu bacem bayam',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  return createEl('section', {
    className:
      'mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-16',
    children: [
      createEl('div', {
        className: 'lg:col-span-7',
        children: [overline, titleEl, descEl, ctaRow, demoBar, trustRow],
      }),
      createEl('div', { className: 'lg:col-span-5', children: [heroVisual] }),
    ],
  });
}

function createStigmaBanner(): HTMLElement {
  return createEl('section', {
    className: 'bg-slate-900 py-10 text-white',
    children: [
      createEl('div', {
        className:
          'mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:px-6 md:flex-row',
        children: [
          createMiKritingIllustration(86),
          createEl('div', {
            className: 'text-center md:text-left',
            children: [
              createEl('p', {
                className: 'text-xs font-semibold text-amber-400',
                text: 'Mitos lama yang kami pensiunkan',
              }),
              createEl('p', {
                className:
                  'mt-1 text-xl font-bold text-slate-300 line-through decoration-red-500 decoration-2',
                text: COPY.landing.stigmaStrike,
              }),
              createEl('h2', {
                className: 'mt-1 text-2xl font-extrabold text-amber-400 sm:text-3xl',
                text: COPY.landing.stigmaFlip,
              }),
              createEl('p', {
                className: 'mt-1 font-hand text-2xl text-emerald-300',
                text: COPY.landing.stigmaHand,
              }),
            ],
          }),
          createLulusTanggalTuaStamp(94),
        ],
      }),
    ],
  });
}

function createStoryAndMetricsSection(): HTMLElement {
  const metricStrip = createEl('div', {
    className:
      'reveal-on-scroll sketch-card-emerald grid gap-6 rounded-2xl bg-white p-6 sm:grid-cols-2 lg:grid-cols-4',
    children: COPY.landing.metrics.map((metric) =>
      createEl('div', {
        children: [
          createEl('p', {
            className: 'text-2xl font-extrabold text-emerald-700 tabular-nums',
            text: metric.value,
          }),
          createEl('p', {
            className: 'mt-1 text-xs leading-relaxed text-slate-600',
            text: metric.label,
          }),
        ],
      }),
    ),
  });

  const tapeColors = ['bg-amber-400', 'bg-emerald-600', 'bg-amber-400', 'bg-emerald-600'];
  const frameShadows = [
    'sketch-card-sky',
    'sketch-card-emerald',
    'sketch-card-amber',
    'sketch-card-emerald',
  ];

  const storyCards = createEl('div', {
    className: 'mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4',
    children: COPY.landing.chapters.map((ch, idx) =>
      createEl('article', {
        className: `reveal-on-scroll relative rounded-2xl bg-white p-4 ${frameShadows[idx] ?? 'sketch-card-emerald'}`,
        children: [
          createEl('span', {
            className: `washi-tape ${tapeColors[idx] ?? 'bg-emerald-600'}`,
          }),
          createEl('div', {
            className: 'overflow-hidden rounded-xl border border-slate-200',
            children: [createStorySceneSvg(ch.chapter)],
          }),
          createEl('div', {
            className: 'mt-3 flex items-start justify-between gap-2',
            children: [
              createEl('div', {
                children: [
                  createEl('p', {
                    className: 'font-hand text-2xl leading-none font-bold text-emerald-700',
                    text: ch.bab,
                  }),
                  createEl('h3', {
                    className: 'mt-0.5 text-base font-extrabold text-slate-900',
                    text: ch.title,
                  }),
                ],
              }),
              // Kalender sobek kecil khas Figma
              createEl('div', {
                className:
                  'w-12 shrink-0 overflow-hidden rounded-lg border-[1.5px] border-slate-900 bg-white text-center',
                children: [
                  createEl('div', {
                    className: 'bg-emerald-700 py-0.5 text-[9px] font-bold text-white',
                    text: ch.month,
                  }),
                  createEl('div', {
                    className: 'text-sm font-extrabold leading-tight text-slate-900 tabular-nums',
                    text: ch.day,
                  }),
                  createEl('div', {
                    className: 'pb-0.5 text-[9px] font-medium text-slate-500',
                    text: ch.weekday,
                  }),
                ],
              }),
            ],
          }),
          createEl('p', {
            className: 'mt-2 text-xs leading-relaxed text-slate-600',
            text: ch.desc,
          }),
          createEl('div', {
            className: 'mt-3',
            children: [createBadge(ch.tag, 'emerald')],
          }),
        ],
      }),
    ),
  });

  const raporBanner = createEl('div', {
    className:
      'reveal-on-scroll mt-8 flex flex-col items-center justify-between gap-5 rounded-3xl bg-slate-900 p-6 text-white sm:flex-row sm:px-8',
    children: [
      createEl('div', {
        className: 'flex items-center gap-4',
        children: [
          createLulusTanggalTuaStamp(74),
          createEl('div', {
            children: [
              createEl('h3', {
                className: 'font-hand text-3xl leading-tight font-bold text-amber-400',
                text: 'Akhir bulan: waktunya flexing Rapor 90 Piring',
              }),
              createEl('p', {
                className: 'mt-0.5 max-w-lg text-xs leading-relaxed text-slate-300',
                text: 'Rekap bulanan siap unduh jadi PNG — bukti piring tercatat, saldo aman sampai kiriman turun, rata-rata kalori, dan rekor mi instan.',
              }),
            ],
          }),
        ],
      }),
      createButton({
        label: 'Mulai bab 1-ku',
        variant: 'accent',
        icon: ArrowRight,
        iconPosition: 'right',
        onClick: () => {
          navigateTo('./onboarding.html');
        },
      }),
    ],
  });

  return createEl('section', {
    id: 'cerita',
    className: 'mx-auto max-w-6xl px-4 py-12 sm:px-6',
    children: [
      metricStrip,
      createEl('div', {
        className: 'mt-14 text-center',
        children: [
          createEl('h2', {
            className: 'text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl',
            text: COPY.landing.storyTitle,
          }),
          createEl('p', {
            className: 'mx-auto mt-2 max-w-[65ch] text-sm leading-relaxed text-slate-600',
            text: COPY.landing.storySubtitle,
          }),
        ],
      }),
      storyCards,
      raporBanner,
    ],
  });
}

function createBentoFeaturesSection(): HTMLElement {
  const miniBarHeights = [52, 74, 62, 86, 56, 78, 48];
  const miniBars = createEl('div', {
    className: 'mt-4 flex h-16 items-end gap-2 rounded-xl bg-slate-50 p-3',
    children: miniBarHeights.map((h, i) =>
      createEl('div', {
        className:
          'flex-1 rounded-t-md ' +
          (i === miniBarHeights.length - 1 ? 'bg-amber-500' : 'bg-emerald-600'),
        attrs: { style: `height: ${h}%` },
      }),
    ),
  });

  const bentoGrid = createEl('div', {
    className: 'reveal-on-scroll mt-8 grid gap-5 lg:grid-cols-12',
    children: [
      // F-02 Fitur Andalan (7 kolom)
      createEl('article', {
        className:
          'sketch-card-emerald flex flex-col justify-between gap-5 rounded-3xl bg-emerald-50/70 p-6 sm:flex-row sm:items-center lg:col-span-7',
        children: [
          createEl('div', {
            className: 'flex-1',
            children: [
              createEl('span', {
                className:
                  'inline-flex h-10 w-10 items-center justify-center rounded-xl border-[1.5px] border-slate-900 bg-white text-emerald-700',
                children: [createLucideIcon(Utensils, { size: 18 })],
              }),
              createEl('p', {
                className: 'mt-3 text-xs font-semibold text-emerald-800',
                text: 'Andalan anak kost',
              }),
              createEl('h3', {
                className: 'mt-1 text-xl font-extrabold text-slate-900',
                text: 'Generator paket 3× makan harian',
              }),
              createEl('p', {
                className: 'mt-2 text-xs leading-relaxed text-slate-700',
                text: 'Sebutin budget hari ini, pilih tim masak sendiri, beli jadi, atau campur. Sistem otomatis bagi 25% / 40% / 35% lalu nyari menu paling pas di badan dan dompet.',
              }),
              createEl('p', {
                className: 'mt-3 font-hand text-2xl font-bold text-amber-800',
                text: 'budget Rp25rb → 3 piring, balik Rp1.000',
              }),
            ],
          }),
          createEl('div', {
            className: 'w-full space-y-2.5 sm:w-64 shrink-0',
            children: [
              {
                slot: 'Sarapan · Rp6.250',
                name: 'Nasi Telur Dadar + Kangkung',
                price: 'Rp6.000',
                kcal: '520 kkal',
                photo: './photos/nasi-telur.webp',
              },
              {
                slot: 'Makan siang · Rp10.000',
                name: 'Tongkol Balado + Sayur Asem',
                price: 'Rp9.500',
                kcal: '780 kkal',
                photo: './photos/ikan-lauk.webp',
              },
            ].map((m) =>
              createEl('div', {
                className:
                  'flex items-center gap-3 rounded-2xl border-[1.5px] border-slate-900 bg-white p-2.5',
                children: [
                  createEl('img', {
                    className:
                      'h-14 w-14 shrink-0 rounded-xl border border-slate-900 object-cover bg-slate-100',
                    attrs: {
                      src: m.photo,
                      alt: m.name,
                      width: '56',
                      height: '56',
                      loading: 'lazy',
                    },
                  }),
                  createEl('div', {
                    className: 'min-w-0 flex-1',
                    children: [
                      createEl('p', {
                        className: 'text-[10px] font-bold text-emerald-700',
                        text: m.slot,
                      }),
                      createEl('p', {
                        className: 'mt-0.5 truncate text-xs font-bold text-slate-900',
                        text: m.name,
                      }),
                      createEl('div', {
                        className:
                          'mt-1 flex items-center justify-between text-[11px] tabular-nums',
                        children: [
                          createEl('span', {
                            className: 'font-medium text-slate-500',
                            text: m.kcal,
                          }),
                          createEl('span', {
                            className: 'font-extrabold text-slate-900',
                            text: m.price,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ),
          }),
        ],
      }),
      // Cek Badan 30 Detik (5 kolom)
      createEl('article', {
        className:
          'flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-5',
        children: [
          createEl('div', {
            children: [
              createEl('span', {
                className:
                  'inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700',
                children: [createLucideIcon(Calculator, { size: 18 })],
              }),
              createEl('p', {
                className: 'mt-3 text-xs font-semibold text-sky-700',
                text: 'Cek badan 30 detik',
              }),
              createEl('h3', {
                className: 'mt-1 text-lg font-extrabold text-slate-900',
                text: 'Profil gizi & kalkulator IMT',
              }),
              createEl('p', {
                className: 'mt-1.5 text-xs leading-relaxed text-slate-600',
                text: 'Isi berat, tinggi, usia, aktivitas, dan kota kost. Langsung keluar IMT Kemenkes RI dan target kalori harianmu.',
              }),
            ],
          }),
          createEl('div', {
            className: 'mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4',
            children: [
              createEl('div', {
                className: 'flex items-center justify-between',
                children: [
                  createEl('span', {
                    className: 'text-2xl font-extrabold text-slate-900 tabular-nums',
                    text: 'IMT 21,3',
                  }),
                  createBadge('Normal', 'emerald'),
                ],
              }),
              createEl('div', {
                className: 'mt-2.5 flex h-2 overflow-hidden rounded-full',
                children: [
                  createEl('div', { className: 'w-1/4 bg-sky-500' }),
                  createEl('div', { className: 'w-1/4 bg-emerald-500' }),
                  createEl('div', { className: 'w-1/4 bg-amber-400' }),
                  createEl('div', { className: 'w-1/4 bg-red-500' }),
                ],
              }),
              createEl('p', {
                className: 'mt-2 text-xs text-slate-600 tabular-nums',
                text: 'Target harian ≈ 2.092 kkal (TDEE)',
              }),
            ],
          }),
        ],
      }),
      // Resep Rice Cooker (4 kolom)
      createEl('article', {
        className: 'rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-4',
        children: [
          createEl('span', {
            className:
              'inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800',
            children: [createLucideIcon(ChefHat, { size: 18 })],
          }),
          createEl('p', {
            className: 'mt-3 text-xs font-semibold text-amber-800',
            text: 'Resep rice cooker',
          }),
          createEl('h3', {
            className: 'mt-1 text-base font-extrabold text-slate-900',
            text: 'Masak anti-ribet & opsi beli jadi',
          }),
          createEl('p', {
            className: 'mt-1.5 text-xs leading-relaxed text-slate-600',
            text: 'Lengkap modal per bahan, kalori, protein, dan maks. 5 langkah masak yang ramah alat dapur kamar kost.',
          }),
        ],
      }),
      // Alarm Tanggal Tua (4 kolom)
      createEl('article', {
        className: 'rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-4',
        children: [
          createEl('span', {
            className:
              'inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700',
            children: [createLucideIcon(BarChart3, { size: 18 })],
          }),
          createEl('p', {
            className: 'mt-3 text-xs font-semibold text-emerald-700',
            text: 'Alarm tanggal tua',
          }),
          createEl('h3', {
            className: 'mt-1 text-base font-extrabold text-slate-900',
            text: 'Dashboard budget & pelacak gizi',
          }),
          createEl('p', {
            className: 'mt-1.5 text-xs leading-relaxed text-slate-600',
            text: 'Tiap piring yang dicentang langsung ngisi grafik 7 hari dan sisa uang makan biar saldo nggak kaget.',
          }),
          miniBars,
        ],
      }),
      // Radar Warteg & Pasar (4 kolom)
      createEl('article', {
        className: 'rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-4',
        children: [
          createEl('span', {
            className:
              'inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700',
            children: [createLucideIcon(MapPin, { size: 18 })],
          }),
          createEl('p', {
            className: 'mt-3 text-xs font-semibold text-rose-700',
            text: 'Radar warteg & pasar',
          }),
          createEl('h3', {
            className: 'mt-1 text-base font-extrabold text-slate-900',
            text: 'Info warung jujur dari sesama',
          }),
          createEl('p', {
            className: 'mt-1.5 text-xs leading-relaxed text-slate-600',
            text: 'Setor warteg favorit dekat kampus. Tim kurasi mengecek harganya dulu sebelum tampil buat anak kost lain.',
          }),
          createEl('div', {
            className: 'mt-4 flex flex-wrap gap-2',
            children: [
              createBadge('Sudah dicek tim', 'emerald'),
              createBadge('Menunggu kurasi', 'amber'),
            ],
          }),
        ],
      }),
    ],
  });

  return createEl('section', {
    id: 'fitur',
    className: 'mx-auto max-w-6xl px-4 py-12 sm:px-6',
    children: [
      createEl('div', {
        className: 'text-center',
        children: [
          createEl('h2', {
            className: 'text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl',
            text: COPY.landing.bentoTitle,
          }),
          createEl('p', {
            className: 'mx-auto mt-2 max-w-[65ch] text-sm text-slate-600',
            text: COPY.landing.bentoSubtitle,
          }),
        ],
      }),
      bentoGrid,
    ],
  });
}

function createSplitTicketCalculator(): HTMLElement {
  let sex: Sex = 'pria';
  let activityLevel: ActivityLevel = 'ringan';
  let goal: NutritionGoal = 'jaga';
  let prevImt = 0;
  let prevBmr = 0;
  let prevTarget = 0;

  const weightField = createInputField({
    id: 'calc-weight',
    name: 'weightKg',
    label: 'Berat badan',
    type: 'number',
    value: '58',
    unit: 'kg',
    min: 20,
    max: 300,
    step: 0.5,
    inputMode: 'decimal',
  });
  const heightField = createInputField({
    id: 'calc-height',
    name: 'heightCm',
    label: 'Tinggi badan',
    type: 'number',
    value: '165',
    unit: 'cm',
    min: 100,
    max: 250,
    inputMode: 'numeric',
  });
  const ageField = createInputField({
    id: 'calc-age',
    name: 'age',
    label: 'Usia',
    type: 'number',
    value: '19',
    unit: 'tahun',
    min: 10,
    max: 100,
    inputMode: 'numeric',
  });
  const budgetField = createInputField({
    id: 'calc-budget',
    name: 'monthlyBudgetIdr',
    label: 'Budget bulanan',
    type: 'number',
    value: '750000',
    prefix: 'Rp',
    min: 0,
    step: 10000,
    inputMode: 'numeric',
  });

  const sexWrap = createEl('div', { className: 'flex flex-wrap gap-2' });
  const activitySelect = createEl('select', {
    id: 'calc-activity',
    className:
      'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none',
    children: (Object.keys(COPY.activityLabels) as ActivityLevel[]).map((key) =>
      createEl('option', {
        attrs: { value: key, selected: key === activityLevel ? true : undefined },
        text: COPY.activityLabels[key],
      }),
    ),
    on: {
      change: () => {
        activityLevel = activitySelect.value as ActivityLevel;
        renderResult();
      },
    },
  });

  const goalSelect = createEl('select', {
    id: 'calc-goal',
    className:
      'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none',
    children: (Object.keys(COPY.goalLabels) as NutritionGoal[]).map((key) =>
      createEl('option', {
        attrs: { value: key, selected: key === goal ? true : undefined },
        text: COPY.goalLabels[key],
      }),
    ),
    on: {
      change: () => {
        goal = goalSelect.value as NutritionGoal;
        renderResult();
      },
    },
  });

  const imtNumberEl = createEl('p', {
    className: 'text-4xl font-extrabold text-slate-900 tabular-nums',
    text: '21,3',
  });
  const imtBadgeMount = createEl('div');
  const bmrEl = createEl('p', {
    className: 'text-base font-extrabold text-slate-900 tabular-nums',
  });
  const tdeeEl = createEl('p', {
    className: 'text-base font-extrabold text-emerald-700 tabular-nums',
  });
  const splitRowsWrap = createEl('div', {
    className: 'mt-4 space-y-2 border-t border-emerald-200 pt-3',
  });
  const pointerEl = createEl('span', {
    className:
      'absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900 shadow transition-[left] duration-200',
  });

  function renderSexButtons(): void {
    replaceContent(
      sexWrap,
      (
        [
          { key: 'pria', label: 'Laki-laki' },
          { key: 'wanita', label: 'Perempuan' },
        ] as const
      ).map((opt) =>
        createEl('button', {
          className:
            sex === opt.key
              ? 'ui-tactile inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-emerald-600 bg-emerald-50 px-4 text-xs font-bold text-emerald-800 cursor-pointer'
              : 'ui-tactile inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 cursor-pointer',
          attrs: { type: 'button', 'aria-pressed': String(sex === opt.key) },
          children: [sex === opt.key ? createLucideIcon(Check, { size: 14 }) : null, opt.label],
          on: {
            click: () => {
              sex = opt.key;
              renderSexButtons();
              renderResult();
            },
          },
        }),
      ),
    );
  }

  function pointerPct(category: ImtCategory): number {
    const map: Record<ImtCategory, number> = {
      sangat_kurus: 8,
      kurus: 19,
      normal: 44,
      gemuk: 68,
      obesitas: 89,
    };
    return map[category];
  }

  function renderResult(showErrors = true): boolean {
    const weightKg = Number(weightField.input.value);
    const heightCm = Number(heightField.input.value);
    const age = Number(ageField.input.value);
    const monthlyBudgetIdr = Number(budgetField.input.value);

    weightField.setError(null);
    heightField.setError(null);
    ageField.setError(null);
    budgetField.setError(null);

    if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 300) {
      if (showErrors) {
        weightField.setError('Isi berat 20–300 kg.');
        triggerErrorShake(weightField.wrapper);
      }
      return false;
    }
    if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
      if (showErrors) {
        heightField.setError('Isi tinggi 100–250 cm.');
        triggerErrorShake(heightField.wrapper);
      }
      return false;
    }
    if (!Number.isFinite(age) || age < 10 || age > 100) {
      if (showErrors) {
        ageField.setError('Isi usia 10–100 tahun.');
        triggerErrorShake(ageField.wrapper);
      }
      return false;
    }
    if (!Number.isFinite(monthlyBudgetIdr) || monthlyBudgetIdr < 0) {
      if (showErrors) {
        budgetField.setError('Budget minimal Rp0.');
        triggerErrorShake(budgetField.wrapper);
      }
      return false;
    }

    const res = calculateNutritionProfile({
      sex,
      weightKg,
      heightCm,
      age,
      activityLevel,
      goal,
    });
    const dailyBudget = calculateDailyBudget(monthlyBudgetIdr);
    const slotBudgets = splitDailyBudget(dailyBudget);
    const slotCalories = splitDailyCalories(res.targetCalories);

    animateNumber(imtNumberEl, prevImt || res.imt, res.imt, (v) => formatAngka(v, 1), 220);
    animateNumber(bmrEl, prevBmr || res.bmr, res.bmr, (v) => formatKalori(v), 220);
    animateNumber(
      tdeeEl,
      prevTarget || res.targetCalories,
      res.targetCalories,
      (v) => formatKalori(v),
      220,
    );
    prevImt = res.imt;
    prevBmr = res.bmr;
    prevTarget = res.targetCalories;

    replaceContent(imtBadgeMount, [createImtBadge(res.imtCategory)]);
    pointerEl.style.left = `${pointerPct(res.imtCategory)}%`;

    replaceContent(splitRowsWrap, [
      createEl('div', {
        className: 'flex items-center justify-between text-xs font-bold text-slate-800',
        children: [
          createEl('span', { text: 'Alokasi 3 piring' }),
          createEl('span', {
            className: 'text-emerald-800 tabular-nums',
            text: `${formatRupiah(dailyBudget)}/hari`,
          }),
        ],
      }),
      ...(
        [
          { key: 'sarapan', pct: '25%' },
          { key: 'siang', pct: '40%' },
          { key: 'malam', pct: '35%' },
        ] as const
      ).map((slot) =>
        createEl('div', {
          className: 'flex items-center justify-between text-xs text-slate-700 tabular-nums',
          children: [
            createEl('span', { text: `${COPY.mealSlotLabels[slot.key]} (${slot.pct})` }),
            createEl('span', {
              className: 'font-bold text-slate-900',
              text: `${formatKalori(slotCalories[slot.key])} · ${formatRupiah(slotBudgets[slot.key])}`,
            }),
          ],
        }),
      ),
    ]);
    return true;
  }

  for (const field of [weightField, heightField, ageField, budgetField]) {
    field.input.addEventListener('input', () => {
      renderResult(false);
    });
  }

  renderSexButtons();
  renderResult(false);

  const ticketForm = createEl('form', {
    className: 'space-y-3.5 p-6 lg:col-span-7',
    attrs: { novalidate: '' },
    on: {
      submit: (e) => {
        e.preventDefault();
        if (renderResult(true)) {
          showToast({ message: 'Status gizi & alokasi 3 piring diperbarui!' });
        }
      },
    },
    children: [
      createEl('div', {
        className: 'grid gap-3 sm:grid-cols-2',
        children: [weightField.wrapper, heightField.wrapper],
      }),
      createEl('div', {
        className: 'grid gap-3 sm:grid-cols-2',
        children: [ageField.wrapper, budgetField.wrapper],
      }),
      createEl('div', {
        children: [
          createEl('p', {
            className: 'mb-1.5 text-sm font-semibold text-slate-900',
            text: 'Jenis kelamin',
          }),
          sexWrap,
        ],
      }),
      createEl('div', {
        className: 'grid gap-3 sm:grid-cols-2',
        children: [
          createEl('div', {
            children: [
              createEl('label', {
                className: 'block text-sm font-semibold text-slate-900',
                attrs: { for: 'calc-activity' },
                text: 'Aktivitas',
              }),
              activitySelect,
            ],
          }),
          createEl('div', {
            children: [
              createEl('label', {
                className: 'block text-sm font-semibold text-slate-900',
                attrs: { for: 'calc-goal' },
                text: 'Tujuan',
              }),
              goalSelect,
            ],
          }),
        ],
      }),
      createButton({
        label: 'Hitung sekarang',
        variant: 'primary',
        type: 'submit',
        icon: ArrowRight,
        iconPosition: 'right',
        fullWidth: true,
      }),
    ],
  });

  const ticketResult = createEl('div', {
    className:
      'flex flex-col justify-between border-t-[1.5px] border-dashed border-slate-400 bg-emerald-50/75 p-6 lg:col-span-5 lg:border-t-0 lg:border-l-[1.5px]',
    attrs: { 'aria-live': 'polite' },
    children: [
      createEl('div', {
        children: [
          createEl('p', { className: 'text-xs font-bold text-emerald-800', text: 'Hasil kamu' }),
          createEl('p', { className: 'mt-1 text-xs text-slate-600', text: 'Indeks Massa Tubuh' }),
          createEl('div', {
            className: 'mt-1 flex items-center gap-3',
            children: [imtNumberEl, imtBadgeMount],
          }),
          createEl('div', {
            className: 'relative mt-3 h-2.5 w-full rounded-full bg-slate-200',
            children: [
              createEl('div', {
                className: 'flex h-full overflow-hidden rounded-full',
                children: [
                  createEl('div', { className: 'w-1/4 bg-sky-500' }),
                  createEl('div', { className: 'w-1/4 bg-emerald-500' }),
                  createEl('div', { className: 'w-1/4 bg-amber-400' }),
                  createEl('div', { className: 'w-1/4 bg-red-500' }),
                ],
              }),
              pointerEl,
            ],
          }),
          createEl('div', {
            className:
              'mt-1 flex justify-between text-[11px] font-medium text-slate-600 tabular-nums',
            children: [
              createEl('span', { text: '<18,5' }),
              createEl('span', { text: '18,5–25' }),
              createEl('span', { text: '25,1–27' }),
              createEl('span', { text: '>27' }),
            ],
          }),
          createEl('div', {
            className: 'mt-4 space-y-2 border-t border-emerald-200 pt-3',
            children: [
              createEl('div', {
                className: 'flex items-center justify-between',
                children: [
                  createEl('span', {
                    className: 'text-xs text-slate-600',
                    text: 'Kalori basal (BMR)',
                  }),
                  bmrEl,
                ],
              }),
              createEl('div', {
                className: 'flex items-center justify-between',
                children: [
                  createEl('span', {
                    className: 'text-xs text-slate-600',
                    text: 'Target harian (TDEE)',
                  }),
                  tdeeEl,
                ],
              }),
            ],
          }),
          splitRowsWrap,
        ],
      }),
      createEl('button', {
        className:
          'ui-tactile mt-5 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800 cursor-pointer',
        attrs: { type: 'button' },
        children: ['Racik paket dari hasil ini', createLucideIcon(ArrowRight, { size: 16 })],
        on: {
          click: () => {
            saveGuestDraft({
              sex,
              age: Number(ageField.input.value),
              heightCm: Number(heightField.input.value),
              weightKg: Number(weightField.input.value),
              activityLevel,
              goal,
              monthlyBudgetIdr: Number(budgetField.input.value),
            });
            navigateTo('./masuk.html?from=kalkulator');
          },
        },
      }),
    ],
  });

  return createEl('section', {
    id: 'kalkulator',
    className: 'reveal-on-scroll mx-auto max-w-6xl px-4 py-12 sm:px-6',
    children: [
      createEl('div', {
        className: 'grid items-center gap-8 lg:grid-cols-12',
        children: [
          createEl('div', {
            className: 'lg:col-span-4',
            children: [
              createEl('p', {
                className: 'text-xs font-semibold text-emerald-700',
                text: 'Kalkulator cepat · tanpa daftar',
              }),
              createEl('h2', {
                className:
                  'mt-2 text-3xl font-extrabold leading-tight tracking-tight text-slate-900',
                text: COPY.landing.calcTitle,
              }),
              createEl('p', {
                className: 'mt-3 text-sm leading-relaxed text-slate-600',
                text: COPY.landing.calcSubtitle,
              }),
              createEl('p', {
                className: 'mt-3 font-hand text-2xl font-bold text-amber-800',
                text: COPY.landing.calcHandNote,
              }),
              createEl('div', { className: 'mt-4', children: [createSiNasiIllustration(76)] }),
            ],
          }),
          createEl('div', {
            className: 'sketch-card-amber overflow-hidden rounded-3xl bg-white lg:col-span-8',
            children: [
              createEl('div', {
                className: 'grid lg:grid-cols-12',
                children: [ticketForm, ticketResult],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function createIndramayuPricesSection(): HTMLElement {
  const sectionEl = createEl('section', {
    id: 'harga-pangan',
    className: 'reveal-on-scroll mx-auto max-w-6xl px-4 py-12 sm:px-6',
  });

  let activeCat: 'semua' | FoodCommodityCategory = 'semua';
  let allItems: FoodPriceItem[] = [];
  const tableBody = createEl('tbody', { className: 'divide-y divide-slate-100 text-sm' });
  const filterWrap = createEl('div', { className: 'flex flex-wrap gap-1.5' });
  const countSummaryEl = createEl('p', {
    className: 'text-slate-500',
    text: 'Menampilkan 8 komoditas acuan Kab. Indramayu.',
  });
  const viewAllLabelEl = createEl('span', { text: 'Lihat daftar lengkap komoditas' });

  function renderTable(): void {
    const filteredAll = allItems.filter((i) =>
      activeCat === 'semua' ? true : i.category === activeCat,
    );
    const filtered = filteredAll.slice(0, 8);
    countSummaryEl.textContent = `Menampilkan ${filtered.length} dari ${allItems.length} komoditas acuan Kab. Indramayu.`;
    viewAllLabelEl.textContent = `Lihat daftar lengkap ${allItems.length} komoditas`;

    replaceContent(
      tableBody,
      filtered.map((item) =>
        createEl('tr', {
          className: 'hover:bg-slate-50',
          children: [
            createEl('td', {
              className: 'px-4 py-3 font-bold text-slate-900',
              text: item.commodity,
            }),
            createEl('td', {
              className: 'px-4 py-3 text-slate-700 tabular-nums',
              text: `${formatRupiah(item.priceIdr)} / ${item.unit}`,
            }),
            createEl('td', {
              className: 'px-4 py-3 font-bold text-emerald-700 tabular-nums',
              text: `${formatRupiah(item.portionPriceIdr)} (${item.portionAmount})`,
            }),
            createEl('td', {
              className: 'hidden px-4 py-3 text-xs text-slate-600 sm:table-cell',
              text: item.marketSource,
            }),
          ],
        }),
      ),
    );
  }

  function renderFilters(): void {
    replaceContent(
      filterWrap,
      (
        [
          { key: 'semua', label: 'Semua' },
          { key: 'pokok', label: 'Pokok' },
          { key: 'protein', label: 'Protein' },
          { key: 'sayur', label: 'Sayur' },
          { key: 'bumbu', label: 'Bumbu' },
        ] as const
      ).map((f) => {
        const active = activeCat === f.key;
        return createEl('button', {
          className:
            'ui-tactile min-h-11 rounded-full border px-3.5 text-xs font-bold cursor-pointer ' +
            (active
              ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'),
          attrs: { type: 'button', 'aria-pressed': String(active) },
          text: f.label,
          on: {
            click: () => {
              activeCat = f.key;
              renderFilters();
              renderTable();
            },
          },
        });
      }),
    );
  }

  void fetchFoodPrices().then((res) => {
    allItems = res.data ?? [];
    renderFilters();
    renderTable();
  });

  replaceContent(sectionEl, [
    createEl('div', {
      className: 'rounded-3xl border border-slate-200 bg-white p-6',
      children: [
        createEl('div', {
          className: 'flex flex-col justify-between gap-4 md:flex-row md:items-end',
          children: [
            createEl('div', {
              children: [
                createEl('p', {
                  className: 'text-xs font-semibold text-emerald-700',
                  text: 'Acuan harga pasar nyata · Default Kab. Indramayu (×1)',
                }),
                createEl('h2', {
                  className: 'mt-1 text-2xl font-extrabold tracking-tight text-slate-900',
                  text: 'Harganya nggak ngarang — pakai patokan pasar',
                }),
                createEl('p', {
                  className: 'mt-1 max-w-[65ch] text-xs leading-relaxed text-slate-600',
                  text: 'Biaya per porsi dihitung dari pantauan harga eceran pasar (acuan default Kab. Indramayu ×1) dan otomatis menyesuaikan indeks kota lain seperti Bandung (×1.1) atau Jakarta (×1.3).',
                }),
              ],
            }),
            filterWrap,
          ],
        }),
        createEl('div', {
          className: 'mt-5 overflow-x-auto rounded-2xl border border-slate-200',
          children: [
            createEl('table', {
              className: 'w-full min-w-[560px] text-left',
              children: [
                createEl('thead', {
                  className: 'bg-slate-50 text-xs font-bold text-slate-600',
                  children: [
                    createEl('tr', {
                      children: [
                        createEl('th', { className: 'px-4 py-3', text: 'Komoditas' }),
                        createEl('th', { className: 'px-4 py-3', text: 'Harga pasar' }),
                        createEl('th', { className: 'px-4 py-3', text: 'Biaya 1 porsi kost' }),
                        createEl('th', {
                          className: 'hidden px-4 py-3 sm:table-cell',
                          text: 'Titik pantau',
                        }),
                      ],
                    }),
                  ],
                }),
                tableBody,
              ],
            }),
          ],
        }),
        createEl('div', {
          className: 'mt-4 flex flex-wrap items-center justify-between gap-2 text-xs',
          children: [
            countSummaryEl,
            createEl('a', {
              className:
                'inline-flex min-h-11 items-center gap-1 font-bold text-emerald-700 hover:underline',
              attrs: { href: './lokasi.html#harga-pangan' },
              children: [viewAllLabelEl, createLucideIcon(ArrowRight, { size: 15 })],
            }),
          ],
        }),
      ],
    }),
  ]);

  return sectionEl;
}

function createStepsCharactersAndFooter(): HTMLElement {
  const stepElements: HTMLElement[] = [];
  COPY.landing.steps.forEach((step, idx) => {
    const bgColors = ['bg-emerald-100', 'bg-amber-100', 'bg-sky-100'];
    stepElements.push(
      createEl('div', {
        className: 'flex-1 rounded-2xl border border-slate-200 bg-white p-6 text-center',
        children: [
          createEl('div', {
            className: `mx-auto flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-slate-900 ${bgColors[idx] ?? 'bg-emerald-100'} text-sm font-extrabold text-slate-900`,
            text: step.num,
          }),
          createEl('h3', {
            className: 'mt-4 text-base font-bold text-slate-900',
            text: step.title,
          }),
          createEl('p', {
            className: 'mt-1.5 text-xs leading-relaxed text-slate-600',
            text: step.desc,
          }),
        ],
      }),
    );
    if (idx < 2) {
      stepElements.push(createCurvedStepArrowSvg() as unknown as HTMLElement);
    }
  });

  const characterList = [
    {
      char: COPY.characters.raka,
      boxBg: 'bg-sky-50',
      shadow: 'sketch-card-sky',
      tape: 'bg-amber-400',
      badgeTone: 'sky' as const,
      avatar: createRakaHeroIllustration(84),
    },
    {
      char: COPY.characters.siNasi,
      boxBg: 'bg-emerald-50',
      shadow: 'sketch-card-emerald',
      tape: 'bg-emerald-600',
      badgeTone: 'emerald' as const,
      avatar: createSiNasiIllustration(82),
    },
    {
      char: COPY.characters.buTini,
      boxBg: 'bg-amber-50',
      shadow: 'sketch-card-amber',
      tape: 'bg-amber-400',
      badgeTone: 'amber' as const,
      avatar: createBuTiniAvatar(76),
    },
    {
      char: COPY.characters.miKriting,
      boxBg: 'bg-rose-50',
      shadow: 'sketch-card-rose',
      tape: 'bg-emerald-600',
      badgeTone: 'red' as const,
      avatar: createMiKritingIllustration(82),
    },
  ];

  const charGrid = createEl('div', {
    className: 'reveal-on-scroll mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4',
    children: characterList.map((item) =>
      createEl('article', {
        className: `relative flex flex-col justify-between rounded-2xl bg-white p-4 ${item.shadow}`,
        children: [
          createEl('span', { className: `washi-tape ${item.tape}` }),
          createEl('div', {
            children: [
              createEl('div', {
                className: `flex h-28 items-center justify-center rounded-xl ${item.boxBg}`,
                children: [item.avatar],
              }),
              createEl('div', {
                className: 'mt-3 flex items-center justify-between gap-2',
                children: [
                  createEl('h3', {
                    className: 'font-hand text-3xl leading-none font-bold text-slate-900',
                    text: item.char.name,
                  }),
                  createBadge(item.char.tag, item.badgeTone),
                ],
              }),
              createEl('p', {
                className: 'mt-1 text-xs font-semibold text-emerald-800',
                text: item.char.role,
              }),
              createEl('p', {
                className: 'mt-1.5 text-xs leading-relaxed text-slate-600',
                text: item.char.bio,
              }),
            ],
          }),
          createEl('div', {
            className: 'mt-3 rounded-xl border-[1.5px] border-slate-900 bg-slate-50 p-3',
            children: [
              createEl('p', {
                className: 'text-[11px] font-bold text-emerald-700',
                text: item.char.name,
              }),
              createEl('p', {
                className: 'mt-0.5 text-xs italic leading-snug text-slate-700',
                text: `“${item.char.quote}”`,
              }),
            ],
          }),
        ],
      }),
    ),
  });

  const footer = createEl('footer', {
    className: 'mt-14 border-t border-slate-200 bg-white py-8',
    children: [
      createEl('div', {
        className: 'mx-auto flex max-w-6xl flex-col gap-3 px-4 text-xs text-slate-600 sm:px-6',
        children: [
          createEl('div', {
            className: 'flex flex-wrap items-center justify-between gap-2',
            children: [
              createEl('span', {
                className: 'inline-flex items-center gap-1.5 font-bold text-slate-900',
                children: [
                  createLucideIcon(Utensils, { size: 15, className: 'text-emerald-700' }),
                  `${COPY.brand.name} — ${COPY.brand.tagline}`,
                ],
              }),
              createEl('span', {
                className: 'text-slate-500',
                text: 'Dibuat untuk IT Competition 2026 (HIMATIF POLINDRA) · Web Development',
              }),
            ],
          }),
          createEl('p', { text: COPY.brand.disclaimer }),
          createEl('p', { text: COPY.brand.dataSourceNotice }),
        ],
      }),
    ],
  });

  return createEl('div', {
    children: [
      createEl('section', {
        id: 'cara-kerja',
        className: 'reveal-on-scroll mx-auto max-w-6xl px-4 py-12 sm:px-6',
        children: [
          createEl('div', {
            className: 'text-center',
            children: [
              createEl('p', {
                className: 'text-xs font-semibold text-emerald-700',
                text: 'Cara kerja',
              }),
              createEl('h2', {
                className: 'mt-1 text-3xl font-extrabold tracking-tight text-slate-900',
                text: COPY.landing.stepsTitle,
              }),
            ],
          }),
          createEl('div', {
            className: 'mt-8 flex flex-col items-stretch gap-4 md:flex-row md:items-center',
            children: stepElements,
          }),
        ],
      }),
      createEl('section', {
        className: 'mx-auto max-w-6xl px-4 py-10 sm:px-6',
        children: [
          createEl('div', {
            className: 'text-center',
            children: [
              createEl('p', {
                className: 'text-xs font-semibold text-emerald-700',
                text: 'Penghuni lorong kost',
              }),
              createEl('h2', {
                className: 'mt-1 text-3xl font-extrabold tracking-tight text-slate-900',
                text: 'Kenalan sama geng seperjuangan',
              }),
            ],
          }),
          charGrid,
          createEl('div', {
            className:
              'reveal-on-scroll mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border-[1.5px] border-slate-900 bg-amber-50 p-6 sm:flex-row',
            children: [
              createEl('div', {
                children: [
                  createEl('h3', {
                    className: 'text-lg font-extrabold text-slate-900',
                    text: 'Nemu warteg jujur atau pasar murah dekat kostmu?',
                  }),
                  createEl('p', {
                    className: 'mt-1 text-xs text-slate-700',
                    text: 'Setor lewat form kontribusi — dicek tim dulu biar adik tingkat nggak kena zonk harga.',
                  }),
                ],
              }),
              createButton({
                label: 'Buka radar warteg',
                variant: 'secondary',
                icon: Compass,
                onClick: () => {
                  navigateTo('./lokasi.html');
                },
              }),
            ],
          }),
        ],
      }),
      footer,
    ],
  });
}

if (root) {
  initPwa();
  replaceContent(root, [
    createNavbar(),
    createHeroSection(),
    createStigmaBanner(),
    createStoryAndMetricsSection(),
    createBentoFeaturesSection(),
    createSplitTicketCalculator(),
    createIndramayuPricesSection(),
    createStepsCharactersAndFooter(),
  ]);
  initScrollReveals(root);
}
