import '../styles/main.css';
import { ArrowRight, Info, Moon, Pencil, Sun, Sunrise } from 'lucide';
import { fetchCities } from '../api/menus';
import { fetchMyProfile } from '../api/profile';
import {
  createAppHeader,
  createBottomNav,
  createButton,
  createEmptyState,
  createImtBadge,
  createSkeletonList,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { formatAngka, formatKalori, formatRupiah } from '../lib/format';
import {
  calculateDailyBudget,
  calculateNutritionProfile,
  splitDailyBudget,
  splitDailyCalories,
} from '../services';

const root = document.getElementById('app');

async function initPage(): Promise<void> {
  if (!root) return;

  const header = createAppHeader({ title: 'Status Gizi · 2/2', backHref: '/profil-gizi.html' });
  replaceContent(root, [
    header,
    createEl('div', {
      className: 'mx-auto max-w-md px-4 py-6',
      children: [createSkeletonList(3, 'Menghitung hasil status gizi')],
    }),
    createBottomNav('profil'),
  ]);

  const [profileRes, citiesRes] = await Promise.all([fetchMyProfile(), fetchCities()]);
  const profile = profileRes.data;

  if (!profile) {
    replaceContent(root, [
      header,
      createEl('div', {
        className: 'mx-auto max-w-md px-4 py-8',
        children: [
          createEmptyState({
            title: 'Profil gizi belum diisi',
            description:
              'Isi data tubuh dan budget bulananmu dulu biar Si Nasi bisa menghitung kebutuhan gizimu.',
            actionLabel: 'Isi Profil Gizi',
            onAction: () => {
              window.location.href = '/profil-gizi.html';
            },
          }),
        ],
      }),
      createBottomNav('profil'),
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

  const progressBar = createEl('div', {
    className: 'mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100',
    children: [createEl('div', { className: 'h-full w-full rounded-full bg-emerald-600' })],
  });

  const imtCard = createEl('section', {
    className: 'sketch-card-emerald mt-4 rounded-2xl bg-white p-5',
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
        className: 'mt-1.5 flex items-baseline gap-2',
        children: [
          createEl('p', {
            className: 'text-4xl font-extrabold text-slate-900 tabular-nums',
            text: formatAngka(nutrition.imt, 1),
          }),
          createEl('span', { className: 'text-sm font-medium text-slate-500', text: 'kg/m²' }),
        ],
      }),
      createEl('div', {
        className: 'mt-3 flex h-2.5 overflow-hidden rounded-full bg-slate-100',
        children: [
          createEl('div', { className: 'w-1/4 bg-sky-500' }),
          createEl('div', { className: 'w-1/4 bg-emerald-500' }),
          createEl('div', { className: 'w-1/4 bg-amber-400' }),
          createEl('div', { className: 'w-1/4 bg-red-500' }),
        ],
      }),
      createEl('p', {
        className: 'mt-3 text-xs leading-relaxed text-slate-600',
        text: COPY.imtDescriptions[nutrition.imtCategory],
      }),
      createEl('p', {
        className: 'mt-2 font-hand text-xl text-emerald-700',
        text: 'data siap jadi panduan makan harianmu!',
      }),
    ],
  });

  const energyGrid = createEl('section', {
    className: 'mt-4 grid grid-cols-2 gap-3',
    children: [
      createEl('div', {
        className: 'rounded-2xl border border-slate-200 bg-white p-4',
        children: [
          createEl('p', {
            className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500',
            text: 'BMR',
          }),
          createEl('p', {
            className: 'mt-1 text-2xl font-extrabold text-slate-900 tabular-nums',
            text: formatAngka(nutrition.bmr, 0),
          }),
          createEl('p', { className: 'text-xs text-slate-500', text: 'kkal saat istirahat' }),
        ],
      }),
      createEl('div', {
        className: 'rounded-2xl border-[1.5px] border-amber-400 bg-amber-50 p-4',
        children: [
          createEl('p', {
            className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-amber-800',
            text: 'TDEE · TARGET',
          }),
          createEl('p', {
            className: 'mt-1 text-2xl font-extrabold text-slate-900 tabular-nums',
            text: formatAngka(nutrition.targetCalories, 0),
          }),
          createEl('p', { className: 'text-xs text-amber-900', text: 'kkal per hari' }),
        ],
      }),
    ],
  });

  const splitCard = createEl('section', {
    className: 'mt-4 rounded-2xl border border-slate-200 bg-white p-4',
    children: [
      createEl('div', {
        className: 'flex items-center justify-between gap-2',
        children: [
          createEl('h2', {
            className: 'text-sm font-bold text-slate-900',
            text: 'Pembagian kalori & budget harian',
          }),
          createEl('span', {
            className: 'text-xs font-bold text-emerald-700 tabular-nums',
            text: `${formatRupiah(dailyBudget)}/hari (${cityName})`,
          }),
        ],
      }),
      createEl('div', {
        className: 'mt-3 space-y-2.5',
        children: [
          { key: 'sarapan', icon: Sunrise, pct: '25%' },
          { key: 'siang', icon: Sun, pct: '40%' },
          { key: 'malam', icon: Moon, pct: '35%' },
        ].map((item) => {
          const slotKey = item.key as 'sarapan' | 'siang' | 'malam';
          return createEl('div', {
            className: 'flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5',
            children: [
              createEl('div', {
                className: 'flex items-center gap-2.5',
                children: [
                  createEl('span', {
                    className:
                      'flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700',
                    children: [createLucideIcon(item.icon, { size: 17 })],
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
      'mt-4 flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50 p-3.5 text-xs leading-relaxed text-sky-900',
    children: [
      createLucideIcon(Info, { size: 16, className: 'mt-0.5 text-sky-700' }),
      createEl('p', { text: COPY.brand.disclaimer }),
    ],
  });

  const actions = createEl('div', {
    className: 'mt-5 space-y-2.5',
    children: [
      createButton({
        label: 'Racik Paket Makan Sekarang',
        variant: 'accent',
        icon: ArrowRight,
        iconPosition: 'right',
        fullWidth: true,
        onClick: () => {
          window.location.href = '/beranda.html';
        },
      }),
      createButton({
        label: 'Ubah Profil Gizi',
        variant: 'secondary',
        icon: Pencil,
        fullWidth: true,
        onClick: () => {
          window.location.href = '/profil-gizi.html';
        },
      }),
    ],
  });

  const container = createEl('div', {
    className: 'mx-auto max-w-md px-4 pt-4 pb-24',
    children: [progressBar, imtCard, energyGrid, splitCard, disclaimerBox, actions],
  });

  replaceContent(root, [header, container, createBottomNav('profil')]);
}

void initPage();
