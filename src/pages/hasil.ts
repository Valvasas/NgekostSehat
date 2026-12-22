import '../styles/main.css';
import { ArrowRight, Info, Moon, Pencil, Sun, Sunrise } from 'lucide';
import { fetchCities } from '../api/menus';
import { fetchMyProfile } from '../api/profile';
import {
  createAppShell,
  createButton,
  createEmptyState,
  createImtBadge,
  createSkeletonList,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { navigateTo } from '../lib/storage';
import { formatAngka, formatKalori, formatRupiah } from '../lib/format';
import { animateNumber } from '../lib/motion';
import {
  calculateDailyBudget,
  calculateNutritionProfile,
  splitDailyBudget,
  splitDailyCalories,
} from '../services';
import type { ImtCategory } from '../types/domain';

const root = document.getElementById('app');

function getImtMarkerPercent(imt: number, category: ImtCategory): number {
  if (category === 'sangat_kurus' || imt < 17) return 8;
  if (category === 'kurus' || imt < 18.5) return 22;
  if (category === 'normal' || imt <= 25)
    return Math.min(62, Math.max(32, 30 + ((imt - 18.5) / 6.5) * 32));
  if (category === 'gemuk' || imt <= 27) return 75;
  return 90;
}

async function initPage(): Promise<void> {
  if (!root) return;

  replaceContent(root, [
    createAppShell({
      activeTab: 'profil',
      title: 'Status Gizi',
      subtitle: 'Langkah 2/2 · Hasil IMT Kemenkes RI dan alokasi kalori harian',
      backHref: './profil-gizi.html',
      content: createSkeletonList(3, 'Menghitung hasil status gizi'),
    }),
  ]);

  const [profileRes, citiesRes] = await Promise.all([fetchMyProfile(), fetchCities()]);
  const profile = profileRes.data;

  if (!profile) {
    replaceContent(root, [
      createAppShell({
        activeTab: 'profil',
        title: 'Status Gizi',
        content: createEmptyState({
          title: 'Profil gizi belum diisi',
          description:
            'Isi data tubuh dan budget bulananmu dulu biar Si Nasi bisa menghitung kebutuhan gizimu.',
          actionLabel: 'Isi Profil Gizi',
          onAction: () => {
            navigateTo('./profil-gizi.html');
          },
        }),
      }),
    ]);
    return;
  }

  const nutrition = calculateNutritionProfile({
    sex: profile.sex,
    weightKg: profile.weightKg,
    heightCm: profile.heightCm,
    age: profile.age,
    activityLevel: profile.activityLevel,
    goal: profile.goal,
  });

  const dailyBudget = calculateDailyBudget(profile.monthlyBudgetIdr);
  const slotBudgets = splitDailyBudget(dailyBudget);
  const slotCalories = splitDailyCalories(nutrition.targetCalories);
  const cityName =
    citiesRes.data?.find((c) => c.id === profile.cityId)?.name ?? COPY.brand.locationDefault;

  const imtNumberEl = createEl('p', {
    className: 'text-5xl font-extrabold text-slate-900 tabular-nums',
    text: formatAngka(nutrition.imt, 1),
  });
  const bmrNumberEl = createEl('p', {
    className: 'mt-1 text-3xl font-extrabold text-slate-900 tabular-nums',
    text: formatAngka(nutrition.bmr, 0),
  });
  const tdeeNumberEl = createEl('p', {
    className: 'mt-1 text-3xl font-extrabold text-slate-900 tabular-nums',
    text: formatAngka(nutrition.targetCalories, 0),
  });

  const markerLeft = getImtMarkerPercent(nutrition.imt, nutrition.imtCategory);

  const imtCard = createEl('section', {
    className: 'sketch-card-emerald rounded-2xl bg-white p-6',
    children: [
      createEl('div', {
        className: 'flex items-center justify-between gap-2',
        children: [
          createEl('p', {
            className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500',
            text: 'INDEKS MASSA TUBUH',
          }),
          createImtBadge(nutrition.imtCategory),
        ],
      }),
      createEl('div', {
        className: 'mt-2 flex items-baseline gap-2',
        children: [
          imtNumberEl,
          createEl('span', { className: 'text-sm font-medium text-slate-500', text: 'kg/m²' }),
        ],
      }),
      createEl('div', {
        className: 'relative mt-5 pt-3',
        children: [
          createEl('span', {
            className:
              'absolute top-0 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-slate-900 shadow',
            attrs: { style: `left: ${markerLeft}%`, 'aria-hidden': 'true' },
          }),
          createEl('div', {
            className: 'flex h-3 overflow-hidden rounded-full bg-slate-100',
            children: [
              createEl('div', { className: 'w-[25%] bg-sky-500' }),
              createEl('div', { className: 'w-[40%] bg-emerald-500' }),
              createEl('div', { className: 'w-[15%] bg-amber-400' }),
              createEl('div', { className: 'w-[20%] bg-red-500' }),
            ],
          }),
          createEl('div', {
            className:
              'mt-1.5 flex justify-between text-[11px] font-medium text-slate-500 tabular-nums',
            children: [
              createEl('span', { text: 'Kurus (<18,5)' }),
              createEl('span', { text: 'Normal (18,5–25)' }),
              createEl('span', { text: 'Gemuk (>25)' }),
            ],
          }),
        ],
      }),
      createEl('p', {
        className: 'mt-4 text-sm leading-relaxed text-slate-600',
        text: COPY.imtDescriptions[nutrition.imtCategory],
      }),
      createEl('p', {
        className: 'mt-2 font-hand text-2xl font-bold text-emerald-700',
        text: 'beres! sekarang tinggal racik 3 piring harianmu',
      }),
    ],
  });

  const energyGrid = createEl('section', {
    className: 'grid grid-cols-2 gap-4',
    children: [
      createEl('div', {
        className: 'rounded-2xl border border-slate-200 bg-white p-5',
        children: [
          createEl('p', {
            className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500',
            text: 'BMR',
          }),
          bmrNumberEl,
          createEl('p', { className: 'mt-1 text-xs text-slate-500', text: 'kkal saat istirahat' }),
        ],
      }),
      createEl('div', {
        className: 'sketch-card-amber rounded-2xl bg-amber-50 p-5',
        children: [
          createEl('p', {
            className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-amber-900',
            text: 'TDEE · TARGET',
          }),
          tdeeNumberEl,
          createEl('p', { className: 'mt-1 text-xs text-amber-900', text: 'kkal per hari' }),
        ],
      }),
    ],
  });

  const splitCard = createEl('section', {
    className: 'rounded-2xl border border-slate-200 bg-white p-6',
    children: [
      createEl('div', {
        className: 'flex flex-wrap items-center justify-between gap-2',
        children: [
          createEl('h2', {
            className: 'text-base font-extrabold text-slate-900',
            text: 'Pembagian kalori & budget harian',
          }),
          createEl('span', {
            className: 'text-xs font-bold text-emerald-700 tabular-nums',
            text: `${formatRupiah(dailyBudget)}/hari (${cityName})`,
          }),
        ],
      }),
      createEl('div', {
        className: 'mt-4 space-y-3',
        children: [
          { key: 'sarapan', icon: Sunrise, pct: '25%' },
          { key: 'siang', icon: Sun, pct: '40%' },
          { key: 'malam', icon: Moon, pct: '35%' },
        ].map((item) => {
          const slotKey = item.key as 'sarapan' | 'siang' | 'malam';
          return createEl('div', {
            className: 'flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3',
            children: [
              createEl('div', {
                className: 'flex items-center gap-3',
                children: [
                  createEl('span', {
                    className:
                      'flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-emerald-700',
                    children: [createLucideIcon(item.icon, { size: 18 })],
                  }),
                  createEl('div', {
                    children: [
                      createEl('p', {
                        className: 'text-sm font-bold text-slate-900',
                        text: COPY.mealSlotLabels[slotKey],
                      }),
                      createEl('p', {
                        className: 'text-xs text-slate-500',
                        text: `${item.pct} dari target`,
                      }),
                    ],
                  }),
                ],
              }),
              createEl('div', {
                className: 'text-right tabular-nums',
                children: [
                  createEl('p', {
                    className: 'text-sm font-extrabold text-slate-900',
                    text: formatKalori(slotCalories[slotKey]),
                  }),
                  createEl('p', {
                    className: 'text-xs font-semibold text-emerald-700',
                    text: formatRupiah(slotBudgets[slotKey]),
                  }),
                ],
              }),
            ],
          });
        }),
      }),
    ],
  });

  const disclaimerBox = createEl('div', {
    className:
      'flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-900',
    children: [
      createLucideIcon(Info, { size: 16, className: 'mt-0.5 shrink-0 text-sky-700' }),
      createEl('p', { text: COPY.brand.disclaimer }),
    ],
  });

  const actions = createEl('div', {
    className: 'grid gap-3 sm:grid-cols-2',
    children: [
      createButton({
        label: 'Racik Paket Makan Sekarang',
        variant: 'accent',
        icon: ArrowRight,
        iconPosition: 'right',
        fullWidth: true,
        onClick: () => {
          navigateTo('./beranda.html');
        },
      }),
      createButton({
        label: 'Ubah Profil Gizi',
        variant: 'secondary',
        icon: Pencil,
        fullWidth: true,
        onClick: () => {
          navigateTo('./profil-gizi.html');
        },
      }),
    ],
  });

  const grid = createEl('div', {
    className: 'grid items-start gap-5 lg:grid-cols-12',
    children: [
      createEl('div', { className: 'space-y-4 lg:col-span-6', children: [imtCard, energyGrid] }),
      createEl('div', {
        className: 'space-y-4 lg:col-span-6',
        children: [splitCard, disclaimerBox, actions],
      }),
    ],
  });

  replaceContent(root, [
    createAppShell({
      activeTab: 'profil',
      title: 'Status Gizi & Target Harian',
      subtitle: `Langkah 2/2 · Profil ${profile.displayName} di ${cityName}`,
      backHref: './profil-gizi.html',
      content: grid,
    }),
  ]);

  animateNumber(imtNumberEl, 0, nutrition.imt, (v) => formatAngka(v, 1), 280);
  animateNumber(bmrNumberEl, 0, nutrition.bmr, (v) => formatAngka(v, 0), 300);
  animateNumber(tdeeNumberEl, 0, nutrition.targetCalories, (v) => formatAngka(v, 0), 320);
}

void initPage();
