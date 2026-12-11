import '../styles/main.css';
import { ArrowRight, Calculator, Check, Compass, Sparkles, Utensils } from 'lucide';
import { signInAsDemoJudge } from '../api/auth';
import {
  createBadge,
  createBuTiniAvatar,
  createButton,
  createImtBadge,
  createInputField,
  createLulusTanggalTuaStamp,
  createMiKritingIllustration,
  createRakaHeroIllustration,
  createSiNasiIllustration,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { formatAngka, formatKalori, formatRupiah } from '../lib/format';
import { saveGuestDraft } from '../lib/guestDraft';
import {
  calculateDailyBudget,
  calculateNutritionProfile,
  splitDailyBudget,
  splitDailyCalories,
} from '../services';
import type { ActivityLevel, ImtCategory, NutritionGoal, Sex } from '../types/domain';

const root = document.getElementById('app');

function createNavbar(): HTMLElement {
  const brandLink = createEl('a', {
    className: 'inline-flex min-h-11 items-center gap-2',
    attrs: { href: '/index.html' },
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
    children: [
      createEl('a', {
        className: 'text-sm font-semibold text-slate-700 hover:text-emerald-700',
        attrs: { href: '#cerita' },
        text: 'Cerita Raka',
      }),
      createEl('a', {
        className: 'text-sm font-semibold text-slate-700 hover:text-emerald-700',
        attrs: { href: '#kalkulator' },
        text: 'Kalkulator Gizi',
      }),
      createEl('a', {
        className: 'text-sm font-semibold text-slate-700 hover:text-emerald-700',
        attrs: { href: '#cara-kerja' },
        text: 'Cara Kerja',
      }),
      createEl('a', {
        className: 'text-sm font-semibold text-slate-700 hover:text-emerald-700',
        attrs: { href: '/lokasi.html' },
        text: 'Lokasi Warung',
      }),
    ],
  });

  const authActions = createEl('div', {
    className: 'flex items-center gap-2',
    children: [
      createEl('a', {
        className:
          'inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-bold text-slate-800 hover:bg-slate-100',
        attrs: { href: '/masuk.html' },
        text: 'Masuk',
      }),
      createButton({
        label: 'Mulai Gratis',
        variant: 'accent',
        icon: ArrowRight,
        iconPosition: 'right',
        onClick: () => {
          window.location.href = '/onboarding.html';
        },
      }),
    ],
  });

  return createEl('header', {
    className: 'sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur',
    children: [
      createEl('nav', {
        className: 'mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6',
        attrs: { 'aria-label': 'Navigasi landing' },
        children: [brandLink, navLinks, authActions],
      }),
    ],
  });
}

function createHeroSection(): HTMLElement {
  const eyebrow = createBadge(COPY.landing.heroEyebrow, 'emerald');

  const titleEl = createEl('h1', {
    className:
      'mt-4 text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl',
    children: [
      'Makan sehat, ',
      createEl('span', {
        className:
          'text-emerald-700 underline decoration-amber-500 decoration-4 underline-offset-4',
        text: 'dompet tetap selamat.',
      }),
    ],
  });

  const descEl = createEl('p', {
    className: 'mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-600 sm:text-lg',
    text: COPY.landing.heroDesc,
  });

  const ctaRow = createEl('div', {
    className: 'mt-6 flex flex-wrap items-center gap-3',
    children: [
      createButton({
        label: COPY.landing.heroPrimaryCta,
        variant: 'accent',
        icon: ArrowRight,
        iconPosition: 'right',
        onClick: () => {
          window.location.href = '/onboarding.html';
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

  const judgeQuickBtn = createEl('button', {
    className:
      'mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100',
    attrs: { type: 'button' },
    children: [
      createLucideIcon(Sparkles, { size: 15 }),
      'Juri IT Competition? Coba Akun Demo Raka 1-Klik →',
    ],
    on: {
      click: async () => {
        const res = await signInAsDemoJudge();
        if (res.data) {
          window.location.href = '/beranda.html';
        } else {
          showToast({ message: res.error ?? COPY.errors.unknown });
        }
      },
    },
  });

  const trustList = createEl('ul', {
    className: 'mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-600',
    children: [
      'Tanpa install aplikasi',
      'Rumus Kemenkes RI & Mifflin-St Jeor',
      'Gratis untuk mahasiswa kost',
    ].map((item) =>
      createEl('li', {
        className: 'inline-flex items-center gap-1.5',
        children: [createLucideIcon(Check, { size: 14, className: 'text-emerald-600' }), item],
      }),
    ),
  });

  const previewCard = createEl('div', {
    className: 'sketch-card-emerald relative rounded-3xl bg-white p-6',
    children: [
      createEl('div', {
        className: 'flex items-center justify-between gap-2',
        children: [
          createEl('span', {
            className: 'font-hand text-2xl font-bold text-emerald-700',
            text: '"Udah makan belum?"',
          }),
          createBadge('Contoh Paket Rp24rb', 'emerald'),
        ],
      }),
      createEl('div', {
        className: 'mt-3 flex flex-col items-center gap-3 sm:flex-row',
        children: [
          createRakaHeroIllustration(170),
          createEl('div', {
            className: 'flex-1 space-y-2.5',
            children: [
              createEl('div', {
                className: 'rounded-2xl border border-slate-200 bg-emerald-50 p-3',
                children: [
                  createEl('p', {
                    className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
                    text: 'Si Nasi',
                  }),
                  createEl('p', {
                    className: 'mt-0.5 text-sm font-medium text-slate-800',
                    text: 'Budget Rp25.000 hari ini cukup buat 3x makan bergizi + sisa Rp1.000.',
                  }),
                ],
              }),
              createEl('div', {
                className: 'rounded-2xl border border-slate-200 bg-white p-3',
                children: [
                  createEl('div', {
                    className: 'flex items-center justify-between text-xs font-bold text-slate-900',
                    children: [
                      createEl('span', { text: 'Paket 3x makan siap' }),
                      createEl('span', {
                        className: 'text-emerald-700 tabular-nums',
                        text: '1.980 kkal',
                      }),
                    ],
                  }),
                  createEl('p', {
                    className: 'mt-1 text-xs text-slate-600',
                    text: 'Sarapan Telur Dadar · Tongkol Warteg · Tahu Bacem Bayam',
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
        children: [eyebrow, titleEl, descEl, ctaRow, judgeQuickBtn, trustList],
      }),
      createEl('div', {
        className: 'lg:col-span-5',
        children: [previewCard],
      }),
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
          createMiKritingIllustration(88),
          createEl('div', {
            className: 'text-center md:text-left',
            children: [
              createEl('p', {
                className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-amber-400',
                text: COPY.landing.stigmaEyebrow,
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
          createLulusTanggalTuaStamp(96),
        ],
      }),
    ],
  });
}

function createMetricsAndStorySection(): HTMLElement {
  const metricCards = createEl('div', {
    className:
      'sketch-card-emerald grid gap-6 rounded-2xl bg-white p-6 sm:grid-cols-2 lg:grid-cols-4',
    children: COPY.landing.metrics.map((metric) =>
      createEl('div', {
        children: [
          createEl('p', {
            className: 'text-2xl font-extrabold text-emerald-700 tabular-nums',
            text: metric.value,
          }),
          createEl('p', {
            className: 'mt-1 text-xs font-medium leading-relaxed text-slate-600',
            text: metric.label,
          }),
        ],
      }),
    ),
  });

  const chaptersGrid = createEl('div', {
    className: 'mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4',
    children: COPY.landing.chapters.map((chapter) =>
      createEl('article', {
        className: 'sketch-border rounded-2xl bg-white p-4',
        children: [
          createEl('div', {
            className: 'flex items-center justify-between gap-2',
            children: [
              createEl('span', {
                className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
                text: chapter.bab,
              }),
              createBadge(chapter.date, 'neutral'),
            ],
          }),
          createEl('h3', {
            className: 'mt-2 text-base font-bold text-slate-900',
            text: chapter.title,
          }),
          createEl('p', {
            className: 'mt-1.5 text-sm leading-relaxed text-slate-600',
            text: chapter.desc,
          }),
        ],
      }),
    ),
  });

  const characterCards = createEl('div', {
    className: 'mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4',
    children: [
      {
        char: COPY.characters.raka,
        avatar: createRakaHeroIllustration(68),
        tone: 'emerald' as const,
        quote: COPY.characters.raka.quote,
      },
      {
        char: COPY.characters.siNasi,
        avatar: createSiNasiIllustration(68),
        tone: 'emerald' as const,
        quote: COPY.characters.siNasi.greeting,
      },
      {
        char: COPY.characters.buTini,
        avatar: createBuTiniAvatar(64),
        tone: 'neutral' as const,
        quote: COPY.characters.buTini.greeting,
      },
      {
        char: COPY.characters.miKriting,
        avatar: createMiKritingIllustration(68),
        tone: 'amber' as const,
        quote: COPY.characters.miKriting.rule,
      },
    ].map((item) =>
      createEl('article', {
        className: 'rounded-2xl border border-slate-200 bg-white p-4',
        children: [
          createEl('div', {
            className: 'flex items-center gap-3',
            children: [
              item.avatar,
              createEl('div', {
                children: [
                  createEl('h3', {
                    className: 'text-base font-bold text-slate-900',
                    text: item.char.name,
                  }),
                  createBadge(item.char.role, item.tone),
                ],
              }),
            ],
          }),
          createEl('p', {
            className: 'mt-3 text-xs leading-relaxed text-slate-600',
            text: item.char.bio,
          }),
          createEl('p', {
            className:
              'mt-2.5 rounded-xl bg-slate-50 p-2.5 text-xs font-medium italic text-slate-800',
            text: `“${item.quote}”`,
          }),
        ],
      }),
    ),
  });

  return createEl('section', {
    id: 'cerita',
    className: 'mx-auto max-w-6xl px-4 py-12 sm:px-6',
    children: [
      metricCards,
      createEl('div', {
        className: 'mt-12',
        children: [
          createEl('p', {
            className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
            text: COPY.landing.storyEyebrow,
          }),
          createEl('h2', {
            className: 'mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl',
            text: COPY.landing.storyTitle,
          }),
          chaptersGrid,
          characterCards,
        ],
      }),
    ],
  });
}

function createGuestCalculatorSection(): HTMLElement {
  let sex: Sex = 'pria';
  let activityLevel: ActivityLevel = 'ringan';
  let goal: NutritionGoal = 'jaga';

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
    label: 'Budget makan per bulan',
    type: 'number',
    value: '750000',
    prefix: 'Rp',
    min: 0,
    step: 10000,
    inputMode: 'numeric',
    helperText: 'Otomatis dibagi 30 hari & proporsi 25% / 40% / 35%',
  });

  // Pemilih jenis kelamin
  const sexGroup = createEl('div', { className: 'space-y-1.5' });
  const sexLabel = createEl('p', {
    className: 'text-sm font-semibold text-slate-900',
    text: 'Jenis kelamin',
  });
  const sexButtonsWrap = createEl('div', { className: 'flex flex-wrap gap-2' });

  // Pemilih aktivitas & tujuan memakai select aksesibel berlabel
  const activitySelect = createEl('select', {
    id: 'calc-activity',
    className:
      'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none',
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
      'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none',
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

  const resultContainer = createEl('div', {
    className: 'rounded-2xl border-[1.5px] border-slate-900 bg-emerald-50/70 p-5',
    attrs: { 'aria-live': 'polite' },
  });

  function renderSexButtons(): void {
    const btns = (
      [
        { key: 'pria', label: 'Laki-laki' },
        { key: 'wanita', label: 'Perempuan' },
      ] as const
    ).map((opt) =>
      createEl('button', {
        className:
          sex === opt.key
            ? 'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-emerald-600 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700'
            : 'inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700',
        attrs: { type: 'button', 'aria-pressed': String(sex === opt.key) },
        children: [sex === opt.key ? createLucideIcon(Check, { size: 15 }) : null, opt.label],
        on: {
          click: () => {
            sex = opt.key;
            renderSexButtons();
            renderResult();
          },
        },
      }),
    );
    replaceContent(sexButtonsWrap, btns);
  }

  function getImtBarPosition(category: ImtCategory): number {
    const map: Record<ImtCategory, number> = {
      sangat_kurus: 10,
      kurus: 28,
      normal: 52,
      gemuk: 75,
      obesitas: 92,
    };
    return map[category];
  }

  function renderResult(): void {
    const weightKg = Number(weightField.input.value);
    const heightCm = Number(heightField.input.value);
    const age = Number(ageField.input.value);
    const monthlyBudgetIdr = Number(budgetField.input.value);

    weightField.setError(null);
    heightField.setError(null);
    ageField.setError(null);
    budgetField.setError(null);

    if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 300) {
      weightField.setError('Isi berat badan antara 20–300 kg.');
      return;
    }
    if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
      heightField.setError('Isi tinggi badan antara 100–250 cm.');
      return;
    }
    if (!Number.isFinite(age) || age < 10 || age > 100) {
      ageField.setError('Isi usia antara 10–100 tahun.');
      return;
    }
    if (!Number.isFinite(monthlyBudgetIdr) || monthlyBudgetIdr < 0) {
      budgetField.setError('Budget tidak boleh negatif.');
      return;
    }

    const profileResult = calculateNutritionProfile({
      sex,
      weightKg,
      heightCm,
      age,
      activityLevel,
      goal,
    });
    const dailyBudget = calculateDailyBudget(monthlyBudgetIdr);
    const slotBudgets = splitDailyBudget(dailyBudget);
    const slotCalories = splitDailyCalories(profileResult.targetCalories);

    const headerRow = createEl('div', {
      className: 'flex flex-wrap items-center justify-between gap-2',
      children: [
        createEl('p', {
          className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-600',
          text: 'Indeks Massa Tubuh (IMT)',
        }),
        createImtBadge(profileResult.imtCategory),
      ],
    });

    const imtValueRow = createEl('div', {
      className: 'mt-1 flex items-baseline gap-2',
      children: [
        createEl('p', {
          className: 'text-4xl font-extrabold text-slate-900 tabular-nums',
          text: formatAngka(profileResult.imt, 1),
        }),
        createEl('span', { className: 'text-sm font-medium text-slate-600', text: 'kg/m²' }),
      ],
    });

    const imtBar = createEl('div', {
      className: 'relative mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 flex',
      children: [
        createEl('div', { className: 'h-full w-1/4 bg-sky-500' }),
        createEl('div', { className: 'h-full w-1/4 bg-emerald-500' }),
        createEl('div', { className: 'h-full w-1/4 bg-amber-400' }),
        createEl('div', { className: 'h-full w-1/4 bg-red-500' }),
      ],
    });

    const indicatorWrap = createEl('div', {
      className: 'mt-1 text-xs font-medium text-slate-600 flex justify-between',
      children: [
        createEl('span', { text: 'Kurus' }),
        createEl('span', { text: 'Normal (18,5–25)' }),
        createEl('span', { text: 'Gemuk / Obesitas' }),
      ],
    });

    const statsGrid = createEl('div', {
      className: 'mt-4 grid grid-cols-2 gap-3',
      children: [
        createEl('div', {
          className: 'rounded-xl border border-slate-200 bg-white p-3',
          children: [
            createEl('p', {
              className: 'text-xs font-medium text-slate-500',
              text: 'Kalori Basal (BMR)',
            }),
            createEl('p', {
              className: 'mt-0.5 text-lg font-extrabold text-slate-900 tabular-nums',
              text: formatKalori(profileResult.bmr),
            }),
          ],
        }),
        createEl('div', {
          className: 'rounded-xl border border-amber-300 bg-amber-50 p-3',
          children: [
            createEl('p', {
              className: 'text-xs font-medium text-amber-900',
              text: 'Target Harian (TDEE)',
            }),
            createEl('p', {
              className: 'mt-0.5 text-lg font-extrabold text-emerald-700 tabular-nums',
              text: formatKalori(profileResult.targetCalories),
            }),
          ],
        }),
      ],
    });

    const splitList = createEl('div', {
      className: 'mt-4 space-y-2 rounded-xl border border-slate-200 bg-white p-3.5',
      children: [
        createEl('div', {
          className: 'flex items-center justify-between text-xs font-bold text-slate-700',
          children: [
            createEl('span', { text: 'Pembagian 3 Waktu Makan' }),
            createEl('span', {
              className: 'text-emerald-700 tabular-nums',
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
            className: 'flex items-center justify-between text-xs text-slate-600 tabular-nums',
            children: [
              createEl('span', { text: `${COPY.mealSlotLabels[slot.key]} (${slot.pct})` }),
              createEl('span', {
                className: 'font-bold text-slate-900',
                text: `${formatKalori(slotCalories[slot.key])} · ${formatRupiah(slotBudgets[slot.key])}`,
              }),
            ],
          }),
        ),
      ],
    });

    const noteEl = createEl('p', {
      className: 'mt-3 font-hand text-xl text-emerald-800',
      text: `${COPY.landing.calcHandNote} (posisi skala ${getImtBarPosition(profileResult.imtCategory)}%)`,
    });

    const continueBtn = createButton({
      label: 'Racik Paket dari Hasil Ini →',
      variant: 'primary',
      fullWidth: true,
      className: 'mt-3',
      onClick: () => {
        saveGuestDraft({
          sex,
          age,
          heightCm,
          weightKg,
          activityLevel,
          goal,
          monthlyBudgetIdr,
        });
        window.location.href = '/masuk.html?from=kalkulator';
      },
    });

    replaceContent(resultContainer, [
      headerRow,
      imtValueRow,
      imtBar,
      indicatorWrap,
      statsGrid,
      splitList,
      noteEl,
      continueBtn,
    ]);
  }

  renderSexButtons();
  sexGroup.append(sexLabel, sexButtonsWrap);

  const formEl = createEl('form', {
    className: 'space-y-4',
    on: {
      submit: (e) => {
        e.preventDefault();
        renderResult();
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
      sexGroup,
      createEl('div', {
        children: [
          createEl('label', {
            className: 'block text-sm font-semibold text-slate-900',
            attrs: { for: 'calc-activity' },
            text: 'Tingkat aktivitas',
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
      createButton({
        label: 'Hitung Sekarang →',
        variant: 'primary',
        type: 'submit',
        fullWidth: true,
      }),
    ],
  });

  renderResult();

  return createEl('section', {
    id: 'kalkulator',
    className: 'mx-auto max-w-6xl px-4 py-12 sm:px-6',
    children: [
      createEl('div', {
        className: 'sketch-card-amber rounded-3xl bg-white p-6 sm:p-8',
        children: [
          createEl('div', {
            className: 'max-w-2xl',
            children: [
              createBadge('Kalkulator Tamu Tanpa Daftar', 'amber'),
              createEl('h2', {
                className: 'mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl',
                text: COPY.landing.calcTitle,
              }),
              createEl('p', {
                className: 'mt-1.5 text-sm text-slate-600 sm:text-base',
                text: COPY.landing.calcSubtitle,
              }),
            ],
          }),
          createEl('div', {
            className: 'mt-6 grid items-start gap-6 lg:grid-cols-12',
            children: [
              createEl('div', { className: 'lg:col-span-6', children: [formEl] }),
              createEl('div', { className: 'lg:col-span-6', children: [resultContainer] }),
            ],
          }),
        ],
      }),
    ],
  });
}

function createHowItWorksAndFooter(): HTMLElement {
  const stepsSection = createEl('section', {
    id: 'cara-kerja',
    className: 'mx-auto max-w-6xl px-4 py-12 sm:px-6',
    children: [
      createEl('div', {
        className: 'text-center',
        children: [
          createEl('p', {
            className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
            text: 'CARA KERJA',
          }),
          createEl('h2', {
            className: 'mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl',
            text: COPY.landing.stepsTitle,
          }),
        ],
      }),
      createEl('div', {
        className: 'mt-8 grid gap-4 md:grid-cols-3',
        children: COPY.landing.steps.map((step) =>
          createEl('div', {
            className: 'rounded-2xl border border-slate-200 bg-white p-5',
            children: [
              createEl('div', {
                className:
                  'flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-slate-900 bg-emerald-100 text-sm font-extrabold text-emerald-800',
                text: step.num,
              }),
              createEl('h3', {
                className: 'mt-3 text-base font-bold text-slate-900',
                text: step.title,
              }),
              createEl('p', {
                className: 'mt-1.5 text-sm leading-relaxed text-slate-600',
                text: step.desc,
              }),
            ],
          }),
        ),
      }),
      createEl('div', {
        className:
          'mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border-[1.5px] border-slate-900 bg-emerald-50 p-6 sm:flex-row',
        children: [
          createEl('div', {
            children: [
              createEl('h3', {
                className: 'text-lg font-extrabold text-slate-900',
                text: 'Tahu warung atau pasar murah di dekat kostmu?',
              }),
              createEl('p', {
                className: 'mt-1 text-sm text-slate-600',
                text: 'Lihat direktori warung Indramayu dan bantu rekomendasikan tempat makan ramah dompet.',
              }),
            ],
          }),
          createButton({
            label: 'Buka Lokasi Warung',
            variant: 'secondary',
            icon: Compass,
            onClick: () => {
              window.location.href = '/lokasi.html';
            },
          }),
        ],
      }),
    ],
  });

  const footer = createEl('footer', {
    className: 'border-t border-slate-200 bg-white py-8',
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
                text: 'IT Competition 2026 (HIMATIF POLINDRA) · Cabang Web Development',
              }),
            ],
          }),
          createEl('p', { text: COPY.brand.disclaimer }),
          createEl('p', { text: COPY.brand.sampleDataNotice }),
        ],
      }),
    ],
  });

  return createEl('div', { children: [stepsSection, footer] });
}

if (root) {
  replaceContent(root, [
    createNavbar(),
    createHeroSection(),
    createStigmaBanner(),
    createMetricsAndStorySection(),
    createGuestCalculatorSection(),
    createHowItWorksAndFooter(),
  ]);
}
