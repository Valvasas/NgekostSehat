import '../styles/main.css';
import { ArrowRight, BarChart3, Check, LogOut, Moon, ShieldCheck, Sun, Sunrise } from 'lucide';
import { getCurrentUser, signInAsDemoJudge, signOut } from '../api/auth';
import { fetchCities } from '../api/menus';
import { fetchMyProfile, upsertMyProfile } from '../api/profile';
import {
  createAppShell,
  createBadge,
  createButton,
  createImtBadge,
  createInputField,
  createSiNasiIllustration,
  createSkeletonList,
  showConfirmDialog,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { formatAngka, formatKalori, formatRupiah } from '../lib/format';
import { clearGuestDraft, loadGuestDraft } from '../lib/guestDraft';
import { triggerErrorShake } from '../lib/motion';
import {
  DIETARY_RESTRICTION_OPTIONS,
  getKostPreferences,
  KOST_EQUIPMENT_OPTIONS,
  saveKostPreferences,
} from '../lib/preferences';
import { navigateTo } from '../lib/storage';
import {
  ACTIVITY_MULTIPLIERS,
  calculateDailyBudget,
  calculateNutritionProfile,
  splitDailyBudget,
  splitDailyCalories,
} from '../services';
import type { ActivityLevel, City, KostPreferences, NutritionGoal, Sex } from '../types/domain';

const root = document.getElementById('app');

async function initPage(): Promise<void> {
  if (!root) return;

  replaceContent(root, [
    createAppShell({
      activeTab: 'profil',
      title: 'Profil Gizi & Budget',
      subtitle: 'Langkah 1/2 · Dipakai menghitung IMT, target kalori, dan jatah makan harian',
      content: createSkeletonList(3, 'Memuat profil gizi'),
    }),
  ]);

  let userRes = await getCurrentUser();
  if (!userRes.data) {
    await signInAsDemoJudge();
    userRes = await getCurrentUser();
  }

  const [citiesRes, profileRes] = await Promise.all([fetchCities(), fetchMyProfile()]);
  const cities: City[] = citiesRes.data ?? [];
  const existing = profileRes.data;
  const draft = loadGuestDraft();

  let displayName = existing?.displayName ?? userRes.data?.displayName ?? 'Raka';
  let sex: Sex = existing?.sex ?? draft?.sex ?? 'pria';
  let age = existing?.age ?? draft?.age ?? 19;
  let heightCm = existing?.heightCm ?? draft?.heightCm ?? 165;
  let weightKg = existing?.weightKg ?? draft?.weightKg ?? 58;
  let activityLevel: ActivityLevel = existing?.activityLevel ?? draft?.activityLevel ?? 'ringan';
  let goal: NutritionGoal = existing?.goal ?? draft?.goal ?? 'jaga';
  let monthlyBudgetIdr = existing?.monthlyBudgetIdr ?? draft?.monthlyBudgetIdr ?? 750_000;
  let cityId =
    existing?.cityId || cities.find((c) => c.name === 'Indramayu')?.id || cities[0]?.id || '';
  let kostPrefs: KostPreferences = getKostPreferences(
    userRes.data?.id ?? existing?.id ?? 'default',
  );
  let isDirty = false;

  // Container untuk pratinjau gizi langsung (desktop sticky receipt + mobile compact banner)
  const mobileLiveBanner = createEl('section', {
    className: 'receipt-ticket-soft overflow-hidden rounded-2xl bg-white lg:hidden',
    attrs: { 'aria-live': 'polite' },
  });
  const liveReceiptBody = createEl('div', {
    className: 'p-5',
  });
  const liveReceiptCityEl = createEl('span', {
    className: 'text-xs font-bold text-amber-400 tabular-nums',
  });

  function updateLivePreview(): void {
    const safeWeight = Number.isFinite(weightKg) ? Math.min(300, Math.max(20, weightKg)) : 58;
    const safeHeight = Number.isFinite(heightCm) ? Math.min(250, Math.max(100, heightCm)) : 165;
    const safeAge = Number.isFinite(age) ? Math.min(100, Math.max(10, age)) : 19;
    const safeMonthly = Number.isFinite(monthlyBudgetIdr) ? Math.max(0, monthlyBudgetIdr) : 0;

    const liveNutrition = calculateNutritionProfile({
      sex,
      weightKg: safeWeight,
      heightCm: safeHeight,
      age: safeAge,
      activityLevel,
      goal,
    });
    const dailyBudget = calculateDailyBudget(safeMonthly);
    const slotBudgets = splitDailyBudget(dailyBudget);
    const slotCalories = splitDailyCalories(liveNutrition.targetCalories);
    const selectedCity = cities.find((c) => c.id === cityId);
    const cityLabel = selectedCity
      ? `${selectedCity.name} ×${selectedCity.priceIndex}`
      : 'Indramayu ×1';

    liveReceiptCityEl.textContent = cityLabel;
    budgetPreviewEl.textContent = `Setara ${formatRupiah(dailyBudget)} / hari (dibagi 30 hari)`;

    // Update mobile compact live summary banner
    replaceContent(mobileLiveBanner, [
      createEl('div', {
        className: 'flex items-center justify-between gap-2 bg-slate-900 px-4 py-2 text-white',
        children: [
          createEl('span', {
            className: 'text-[10px] font-extrabold uppercase tracking-[0.1em] text-emerald-300',
            text: 'PRATINJAU GIZI LANGSUNG',
          }),
          createEl('span', {
            className: 'text-[11px] font-bold text-amber-400 tabular-nums',
            text: `${formatRupiah(dailyBudget)}/hari`,
          }),
        ],
      }),
      createEl('div', {
        className: 'flex flex-wrap items-center justify-between gap-3 px-4 py-3 tabular-nums',
        children: [
          createEl('div', {
            className: 'flex items-center gap-2',
            children: [
              createEl('span', {
                className: 'text-xl font-extrabold text-slate-900',
                text: `IMT ${formatAngka(liveNutrition.imt, 1)}`,
              }),
              createImtBadge(liveNutrition.imtCategory),
            ],
          }),
          createEl('div', {
            className: 'text-right text-xs',
            children: [
              createEl('p', {
                className: 'font-extrabold text-slate-900',
                text: `Target ${formatKalori(liveNutrition.targetCalories)}`,
              }),
              createEl('p', {
                className: 'text-[11px] font-medium text-slate-600',
                text: `BMR ${formatAngka(liveNutrition.bmr, 0)} kkal`,
              }),
            ],
          }),
        ],
      }),
    ]);

    // Update desktop sticky perforated receipt preview
    replaceContent(liveReceiptBody, [
      createEl('div', {
        className: 'flex items-start justify-between gap-3',
        children: [
          createEl('div', {
            children: [
              createEl('p', {
                className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500',
                text: 'ESTIMASI IMT KEMENKES',
              }),
              createEl('div', {
                className: 'mt-1 flex items-baseline gap-2',
                children: [
                  createEl('span', {
                    className: 'text-4xl font-extrabold text-slate-900 tabular-nums',
                    text: formatAngka(liveNutrition.imt, 1),
                  }),
                  createEl('span', {
                    className: 'text-xs font-semibold text-slate-500',
                    text: 'kg/m²',
                  }),
                ],
              }),
              createEl('div', {
                className: 'mt-2',
                children: [createImtBadge(liveNutrition.imtCategory)],
              }),
            ],
          }),
          createSiNasiIllustration(58),
        ],
      }),
      createEl('div', {
        className: 'mt-4 grid grid-cols-2 gap-2.5 tabular-nums',
        children: [
          createEl('div', {
            className: 'rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] px-3 py-2.5',
            children: [
              createEl('p', {
                className: 'text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500',
                text: 'BMR ISTIRAHAT',
              }),
              createEl('p', {
                className: 'mt-0.5 text-lg font-extrabold text-slate-900',
                text: formatKalori(liveNutrition.bmr),
              }),
            ],
          }),
          createEl('div', {
            className: 'rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5',
            children: [
              createEl('p', {
                className: 'text-[10px] font-bold uppercase tracking-[0.06em] text-amber-900',
                text: 'TARGET TDEE',
              }),
              createEl('p', {
                className: 'mt-0.5 text-lg font-extrabold text-slate-900',
                text: formatKalori(liveNutrition.targetCalories),
              }),
            ],
          }),
        ],
      }),
      createEl('div', { className: 'dashed-receipt-rule my-4' }),
      createEl('div', {
        className: 'flex items-center justify-between gap-2 text-xs tabular-nums',
        children: [
          createEl('span', {
            className: 'font-extrabold text-slate-900',
            text: 'Jatah 3 Piring Harian',
          }),
          createEl('span', {
            className: 'font-extrabold text-emerald-700',
            text: `${formatRupiah(dailyBudget)} / hari`,
          }),
        ],
      }),
      createEl('div', {
        className: 'mt-2.5 space-y-2',
        children: (
          [
            { key: 'sarapan', icon: Sunrise, pct: '25%' },
            { key: 'siang', icon: Sun, pct: '40%' },
            { key: 'malam', icon: Moon, pct: '35%' },
          ] as const
        ).map((slot) =>
          createEl('div', {
            className:
              'flex items-center justify-between rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] px-3 py-2 text-xs tabular-nums',
            children: [
              createEl('span', {
                className: 'inline-flex items-center gap-2 font-bold text-slate-800',
                children: [
                  createLucideIcon(slot.icon, { size: 14, className: 'text-emerald-700' }),
                  `${COPY.mealSlotLabels[slot.key]} (${slot.pct})`,
                ],
              }),
              createEl('span', {
                className: 'text-right font-extrabold text-slate-900',
                text: `${formatRupiah(slotBudgets[slot.key])} · ${formatKalori(slotCalories[slot.key])}`,
              }),
            ],
          }),
        ),
      }),
      createEl('div', {
        className:
          'mt-4 rounded-xl border border-[#E4DDD0] bg-[#F2EDE4] p-3 text-[11px] leading-relaxed text-slate-700',
        text: COPY.brand.disclaimer,
      }),
      existing
        ? createEl('a', {
            className:
              'ui-tactile mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-700/30 bg-emerald-50 px-3 text-xs font-bold text-emerald-900 hover:bg-emerald-100',
            attrs: { href: './hasil.html' },
            children: [createLucideIcon(BarChart3, { size: 15 }), 'Lihat Hasil Status Gizi'],
          })
        : null,
    ]);
  }

  const nameField = createInputField({
    id: 'prof-name',
    name: 'displayName',
    label: 'Nama panggilan',
    value: displayName,
    required: true,
    onInput: (val) => {
      displayName = val;
    },
  });

  const weightField = createInputField({
    id: 'prof-weight',
    name: 'weightKg',
    label: 'Berat badan',
    type: 'number',
    value: String(weightKg),
    unit: 'kg',
    min: 20,
    max: 300,
    step: 0.5,
    inputMode: 'decimal',
    onInput: (val) => {
      const n = Number(val);
      if (Number.isFinite(n) && n > 0) {
        weightKg = n;
        updateLivePreview();
      }
    },
  });

  const heightField = createInputField({
    id: 'prof-height',
    name: 'heightCm',
    label: 'Tinggi badan',
    type: 'number',
    value: String(heightCm),
    unit: 'cm',
    min: 100,
    max: 250,
    inputMode: 'numeric',
    onInput: (val) => {
      const n = Number(val);
      if (Number.isFinite(n) && n > 0) {
        heightCm = n;
        updateLivePreview();
      }
    },
  });

  const ageField = createInputField({
    id: 'prof-age',
    name: 'age',
    label: 'Usia',
    type: 'number',
    value: String(age),
    unit: 'tahun',
    min: 10,
    max: 100,
    inputMode: 'numeric',
    onInput: (val) => {
      const n = Number(val);
      if (Number.isFinite(n) && n > 0) {
        age = n;
        updateLivePreview();
      }
    },
  });

  const budgetPreviewEl = createEl('p', {
    className: 'mt-1.5 text-xs font-bold text-emerald-700 tabular-nums',
  });

  const budgetField = createInputField({
    id: 'prof-budget',
    name: 'monthlyBudgetIdr',
    label: 'Budget makan bulanan',
    type: 'number',
    value: String(monthlyBudgetIdr),
    prefix: 'Rp',
    min: 0,
    step: 10000,
    inputMode: 'numeric',
    onInput: (val) => {
      const n = Number(val);
      if (Number.isFinite(n) && n >= 0) {
        monthlyBudgetIdr = n;
        updateLivePreview();
      }
    },
  });

  const budgetQuickChips = createEl('div', {
    className: 'mt-2 flex flex-wrap gap-2',
    children: [450_000, 600_000, 750_000, 900_000].map((preset) =>
      createEl('button', {
        className:
          'ui-tactile min-h-10 rounded-full border border-[#D6CFC2] bg-[#FAF8F5] px-3.5 text-xs font-bold text-slate-700 tabular-nums hover:border-emerald-600 hover:bg-emerald-50 cursor-pointer',
        attrs: { type: 'button' },
        text: `${Math.round(preset / 1000)}rb`,
        on: {
          click: () => {
            monthlyBudgetIdr = preset;
            budgetField.input.value = String(preset);
            isDirty = true;
            updateLivePreview();
          },
        },
      }),
    ),
  });

  const sexWrap = createEl('div', { className: 'flex flex-wrap gap-2' });
  function renderSexChips(): void {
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
            'ui-tactile inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm cursor-pointer ' +
            (sex === opt.key
              ? 'border-[1.5px] border-emerald-600 bg-emerald-50 font-bold text-emerald-800'
              : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:bg-[#FAF8F5]'),
          attrs: { type: 'button', 'aria-pressed': String(sex === opt.key) },
          children: [sex === opt.key ? createLucideIcon(Check, { size: 15 }) : null, opt.label],
          on: {
            click: () => {
              sex = opt.key;
              isDirty = true;
              renderSexChips();
              updateLivePreview();
            },
          },
        }),
      ),
    );
  }
  renderSexChips();

  const activityWrap = createEl('div', { className: 'space-y-2' });
  function renderActivityCards(): void {
    replaceContent(
      activityWrap,
      (Object.keys(COPY.activityLabels) as ActivityLevel[]).map((key) => {
        const active = activityLevel === key;
        return createEl('button', {
          className:
            'ui-tactile flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left cursor-pointer ' +
            (active
              ? 'border-[1.5px] border-emerald-600 bg-emerald-50'
              : 'border border-[#E4DDD0] bg-white hover:border-[#D6CFC2] hover:bg-[#FAF8F5]'),
          attrs: { type: 'button', 'aria-pressed': String(active) },
          children: [
            createEl('span', {
              className: active
                ? 'text-xs font-bold text-emerald-900'
                : 'text-xs font-medium text-slate-700',
              text: COPY.activityLabels[key],
            }),
            createBadge(`×${ACTIVITY_MULTIPLIERS[key]}`, active ? 'emerald' : 'neutral'),
          ],
          on: {
            click: () => {
              activityLevel = key;
              isDirty = true;
              renderActivityCards();
              updateLivePreview();
            },
          },
        });
      }),
    );
  }
  renderActivityCards();

  const goalWrap = createEl('div', { className: 'grid gap-2 sm:grid-cols-3' });
  function renderGoalChips(): void {
    replaceContent(
      goalWrap,
      (Object.keys(COPY.goalLabels) as NutritionGoal[]).map((key) => {
        const active = goal === key;
        return createEl('button', {
          className:
            'ui-tactile flex min-h-11 items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs cursor-pointer ' +
            (active
              ? 'border-[1.5px] border-emerald-600 bg-emerald-50 font-bold text-emerald-900'
              : 'border border-[#E4DDD0] bg-white font-medium text-slate-700 hover:border-[#D6CFC2] hover:bg-[#FAF8F5]'),
          attrs: { type: 'button', 'aria-pressed': String(active) },
          children: [active ? createLucideIcon(Check, { size: 14 }) : null, COPY.goalLabels[key]],
          on: {
            click: () => {
              goal = key;
              isDirty = true;
              renderGoalChips();
              updateLivePreview();
            },
          },
        });
      }),
    );
  }
  renderGoalChips();

  const cityHelper = createEl('p', {
    className: 'mt-1.5 text-xs font-medium text-slate-600',
  });

  const citySelect = createEl('select', {
    id: 'prof-city',
    className:
      'mt-1.5 min-h-11 w-full rounded-xl border border-[#D6CFC2] bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none',
    children: cities.map((c) =>
      createEl('option', {
        attrs: { value: c.id, selected: c.id === cityId ? true : undefined },
        text: `${c.name} (×${c.priceIndex})`,
      }),
    ),
    on: {
      change: () => {
        cityId = citySelect.value;
        isDirty = true;
        updateCityHelper();
        updateLivePreview();
      },
    },
  });

  function updateCityHelper(): void {
    const selected = cities.find((c) => c.id === cityId);
    cityHelper.textContent = selected
      ? `Indeks harga ${selected.name} ×${selected.priceIndex} — estimasi harga menu menyesuaikan.`
      : '';
  }
  updateCityHelper();

  const equipmentWrap = createEl('div', { className: 'flex flex-wrap gap-2' });
  function renderEquipmentChips(): void {
    replaceContent(
      equipmentWrap,
      KOST_EQUIPMENT_OPTIONS.map((opt) => {
        const active = kostPrefs.equipment === opt.key;
        return createEl('button', {
          className:
            'ui-tactile inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-xs cursor-pointer ' +
            (active
              ? 'border-[1.5px] border-sky-600 bg-sky-50 font-bold text-sky-900'
              : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:bg-[#FAF8F5]'),
          attrs: { type: 'button', 'aria-pressed': String(active), title: opt.hint },
          children: [active ? createLucideIcon(Check, { size: 13 }) : null, opt.label],
          on: {
            click: () => {
              kostPrefs = { ...kostPrefs, equipment: opt.key };
              isDirty = true;
              renderEquipmentChips();
            },
          },
        });
      }),
    );
  }
  renderEquipmentChips();

  const restrictionWrap = createEl('div', { className: 'flex flex-wrap gap-2' });
  function renderRestrictionChips(): void {
    replaceContent(
      restrictionWrap,
      DIETARY_RESTRICTION_OPTIONS.map((opt) => {
        const active = kostPrefs.restrictions.includes(opt.key);
        return createEl('button', {
          className:
            'ui-tactile inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-xs cursor-pointer ' +
            (active
              ? 'border-[1.5px] border-amber-600 bg-amber-50 font-bold text-amber-900'
              : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:bg-[#FAF8F5]'),
          attrs: { type: 'button', 'aria-pressed': String(active) },
          children: [active ? createLucideIcon(Check, { size: 13 }) : null, opt.label],
          on: {
            click: () => {
              const nextRestrictions = active
                ? kostPrefs.restrictions.filter((r) => r !== opt.key)
                : [...kostPrefs.restrictions, opt.key];
              kostPrefs = { ...kostPrefs, restrictions: nextRestrictions };
              isDirty = true;
              renderRestrictionChips();
            },
          },
        });
      }),
    );
  }
  renderRestrictionChips();

  // Inisialisasi pratinjau langsung
  updateLivePreview();

  const submitBtn = createButton({
    label: 'Hitung Status Gizi',
    variant: 'primary',
    type: 'submit',
    icon: ArrowRight,
    iconPosition: 'right',
    fullWidth: true,
  });

  function createSectionHeading(step: string, title: string): HTMLElement {
    return createEl('div', {
      className: 'flex items-center gap-2 border-b border-[#E4DDD0] pb-2',
      children: [
        createEl('span', {
          className:
            'inline-flex h-5 w-5 items-center justify-center rounded-md bg-emerald-100 text-[11px] font-extrabold text-emerald-900 tabular-nums',
          text: step,
        }),
        createEl('h2', {
          className: 'text-xs font-extrabold uppercase tracking-[0.08em] text-slate-700',
          text: title,
        }),
      ],
    });
  }

  const formEl = createEl('form', {
    className: 'warm-card space-y-6 rounded-2xl p-5 sm:p-6 lg:col-span-7',
    attrs: { novalidate: '' },
    on: {
      submit: async (e) => {
        e.preventDefault();
        nameField.setError(null);
        weightField.setError(null);
        heightField.setError(null);
        ageField.setError(null);
        budgetField.setError(null);

        displayName = nameField.input.value.trim();
        weightKg = Number(weightField.input.value);
        heightCm = Number(heightField.input.value);
        age = Number(ageField.input.value);
        monthlyBudgetIdr = Number(budgetField.input.value);

        if (!displayName) {
          nameField.setError('Isi nama panggilanmu dulu ya.');
          triggerErrorShake(formEl);
          return;
        }
        if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 300) {
          weightField.setError('Berat badan harus antara 20–300 kg.');
          triggerErrorShake(formEl);
          return;
        }
        if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
          heightField.setError('Tinggi badan harus antara 100–250 cm.');
          triggerErrorShake(formEl);
          return;
        }
        if (!Number.isFinite(age) || age < 10 || age > 100) {
          ageField.setError('Usia harus antara 10–100 tahun.');
          triggerErrorShake(formEl);
          return;
        }
        if (!Number.isFinite(monthlyBudgetIdr) || monthlyBudgetIdr < 0) {
          budgetField.setError('Budget bulanan harus >= Rp0.');
          triggerErrorShake(formEl);
          return;
        }

        submitBtn.setLoading(true, 'Menyimpan profil...');
        const saved = await upsertMyProfile({
          displayName,
          sex,
          age,
          heightCm,
          weightKg,
          activityLevel,
          goal,
          monthlyBudgetIdr,
          cityId,
        });
        submitBtn.setLoading(false);

        if (saved.error || !saved.data) {
          showToast({ message: saved.error ?? COPY.errors.unknown });
          return;
        }

        saveKostPreferences(kostPrefs, saved.data.id);
        clearGuestDraft();
        isDirty = false;
        navigateTo('./hasil.html');
      },
    },
    children: [
      createEl('div', {
        className: 'space-y-4',
        children: [
          createSectionHeading('1', 'Data Tubuh'),
          createEl('div', {
            className: 'grid gap-4 sm:grid-cols-2',
            children: [nameField.wrapper, ageField.wrapper],
          }),
          createEl('div', {
            className: 'grid gap-4 sm:grid-cols-2',
            children: [weightField.wrapper, heightField.wrapper],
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
        ],
      }),
      createEl('div', {
        className: 'space-y-4',
        children: [
          createSectionHeading('2', 'Aktivitas & Tujuan'),
          createEl('div', {
            children: [
              createEl('p', {
                className: 'mb-1.5 text-sm font-semibold text-slate-900',
                text: 'Tingkat aktivitas',
              }),
              activityWrap,
            ],
          }),
          createEl('div', {
            children: [
              createEl('p', {
                className: 'mb-1.5 text-sm font-semibold text-slate-900',
                text: 'Tujuan gizi',
              }),
              goalWrap,
            ],
          }),
        ],
      }),
      createEl('div', {
        className: 'space-y-4',
        children: [
          createSectionHeading('3', 'Kota & Budget'),
          createEl('div', {
            className: 'grid gap-4 sm:grid-cols-2',
            children: [
              createEl('div', {
                children: [
                  createEl('label', {
                    className: 'block text-sm font-semibold text-slate-900',
                    attrs: { for: 'prof-city' },
                    text: 'Kota domisili kost',
                  }),
                  citySelect,
                  cityHelper,
                ],
              }),
              createEl('div', {
                children: [budgetField.wrapper, budgetPreviewEl, budgetQuickChips],
              }),
            ],
          }),
        ],
      }),
      createEl('div', {
        className: 'space-y-3 rounded-2xl border border-[#E4DDD0] bg-[#F2EDE4] p-4',
        children: [
          createEl('div', {
            children: [
              createEl('p', {
                className: 'text-sm font-bold text-slate-900',
                text: 'Preferensi Kamar Kost & Pantangan',
              }),
              createEl('p', {
                className: 'text-xs text-slate-600',
                text: 'Otomatis menyaring rekomendasi 3× makan dan daftar belanja di Beranda.',
              }),
            ],
          }),
          createEl('div', {
            children: [
              createEl('p', {
                className: 'mb-1.5 text-xs font-semibold text-slate-700',
                text: 'Alat masak tersedia',
              }),
              equipmentWrap,
            ],
          }),
          createEl('div', {
            children: [
              createEl('p', {
                className: 'mb-1.5 text-xs font-semibold text-slate-700',
                text: 'Pantangan / kondisi lambung',
              }),
              restrictionWrap,
            ],
          }),
        ],
      }),
      submitBtn,
    ],
  });

  formEl.addEventListener('input', () => {
    isDirty = true;
  });
  formEl.addEventListener('change', () => {
    isDirty = true;
  });
  window.addEventListener('beforeunload', (e) => {
    if (!isDirty) return;
    e.preventDefault();
    e.returnValue = '';
  });

  const liveReceiptCard = createEl('section', {
    className: 'receipt-ticket hidden overflow-hidden rounded-2xl bg-white lg:block',
    attrs: { 'aria-live': 'polite' },
    children: [
      createEl('div', {
        className: 'flex items-center justify-between gap-2 bg-slate-900 px-5 py-3 text-white',
        children: [
          createEl('span', {
            className: 'text-[11px] font-extrabold uppercase tracking-[0.1em] text-emerald-300',
            text: 'PRATINJAU GIZI & JATAH PIRING',
          }),
          liveReceiptCityEl,
        ],
      }),
      liveReceiptBody,
      createEl('div', { className: 'receipt-perforation -mb-px' }),
    ],
  });

  const accountCard = createEl('section', {
    className: 'warm-card space-y-3 rounded-2xl p-5',
    children: [
      createEl('div', {
        children: [
          createEl('p', {
            className: 'text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500',
            text: 'AKUN AKTIF',
          }),
          createEl('p', {
            className: 'mt-1 truncate text-sm font-bold text-slate-900',
            text: userRes.data?.email ?? 'Sesi Lokal',
          }),
          createEl('div', {
            className: 'mt-1.5',
            children: [
              createBadge(
                userRes.data?.role === 'admin' ? 'Admin Verifikator' : 'Mahasiswa Kost',
                userRes.data?.role === 'admin' ? 'sky' : 'emerald',
              ),
            ],
          }),
        ],
      }),
      createEl('div', {
        className: 'flex flex-col gap-2 pt-1',
        children: [
          createEl('a', {
            className:
              'ui-tactile inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#D6CFC2] bg-[#FAF8F5] px-3.5 text-xs font-bold text-slate-800 hover:bg-[#F2EDE4]',
            attrs: { href: './admin.html' },
            children: [
              createLucideIcon(ShieldCheck, { size: 15, className: 'text-emerald-700' }),
              'Buka Panel Admin',
            ],
          }),
          createButton({
            label: 'Keluar & Ganti Akun',
            variant: 'secondary',
            icon: LogOut,
            fullWidth: true,
            onClick: async () => {
              const ok = await showConfirmDialog({
                title: 'Yakin mau keluar & ganti akun?',
                description: isDirty
                  ? 'Ada perubahan profil yang belum disimpan. Keluar sekarang akan membuang perubahan yang belum disimpan.'
                  : 'Sesi aktifmu akan ditutup. Catatan makan dan profilmu tetap tersimpan aman.',
                confirmLabel: 'Ya, keluar',
                cancelLabel: 'Tetap di sini',
                variant: 'danger',
              });
              if (!ok) return;
              isDirty = false;
              await signOut();
              navigateTo('./masuk.html');
            },
          }),
        ],
      }),
    ],
  });

  const rightPreviewColumn = createEl('aside', {
    className: 'space-y-4 lg:col-span-5 lg:sticky lg:top-20',
    children: [liveReceiptCard, accountCard],
  });

  const workspace = createEl('div', {
    className: 'space-y-4',
    children: [
      mobileLiveBanner,
      createEl('div', {
        className: 'grid items-start gap-5 lg:grid-cols-12',
        children: [formEl, rightPreviewColumn],
      }),
    ],
  });

  replaceContent(root, [
    createAppShell({
      activeTab: 'profil',
      title: 'Profil Gizi & Budget',
      subtitle: 'Langkah 1/2 · Atur data tubuh, aktivitas, kota, dan jatah makan bulanan',
      content: workspace,
    }),
  ]);
}

void initPage();
