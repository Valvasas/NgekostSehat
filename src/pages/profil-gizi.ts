import '../styles/main.css';
import { ArrowRight, Check, LogOut } from 'lucide';
import { getCurrentUser, signInAsDemoJudge, signOut } from '../api/auth';
import { fetchCities } from '../api/menus';
import { fetchMyProfile, upsertMyProfile } from '../api/profile';
import {
  createAppHeader,
  createBadge,
  createBottomNav,
  createButton,
  createInputField,
  createSiNasiIllustration,
  createSkeletonList,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { formatRupiah } from '../lib/format';
import { loadGuestDraft } from '../lib/guestDraft';
import { ACTIVITY_MULTIPLIERS, calculateDailyBudget } from '../services';
import type { ActivityLevel, City, NutritionGoal, Sex } from '../types/domain';

const root = document.getElementById('app');

async function initPage(): Promise<void> {
  if (!root) return;

  const header = createAppHeader({ title: 'Profil Gizi · 1/2', backHref: '/beranda.html' });
  const skeletonWrap = createEl('div', {
    className: 'mx-auto max-w-md px-4 py-6',
    children: [createSkeletonList(3, 'Memuat profil gizi')],
  });
  replaceContent(root, [header, skeletonWrap, createBottomNav('profil')]);

  let userRes = await getCurrentUser();
  if (!userRes.data) {
    // Jika belum ada sesi saat membuka langsung, otomatis pakai sesi demo lokal agar tidak buntu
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

  const nameField = createInputField({
    id: 'prof-name',
    name: 'displayName',
    label: 'Nama panggilan',
    value: displayName,
    required: true,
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
        updateBudgetPreview();
      }
    },
  });

  function updateBudgetPreview(): void {
    const daily = calculateDailyBudget(Math.max(0, monthlyBudgetIdr));
    budgetPreviewEl.textContent = `Setara ${formatRupiah(daily)} / hari (dibagi 30 hari)`;
  }
  updateBudgetPreview();

  const budgetQuickChips = createEl('div', {
    className: 'mt-2 flex flex-wrap gap-2',
    children: [450_000, 600_000, 750_000, 900_000].map((preset) =>
      createEl('button', {
        className:
          'min-h-11 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-600',
        attrs: { type: 'button' },
        text: `${formatRupiah(preset / 1000).replace('Rp', '')}rb`,
        on: {
          click: () => {
            monthlyBudgetIdr = preset;
            budgetField.input.value = String(preset);
            updateBudgetPreview();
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
            sex === opt.key
              ? 'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-emerald-600 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700'
              : 'inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700',
          attrs: { type: 'button', 'aria-pressed': String(sex === opt.key) },
          children: [sex === opt.key ? createLucideIcon(Check, { size: 15 }) : null, opt.label],
          on: {
            click: () => {
              sex = opt.key;
              renderSexChips();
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
          className: active
            ? 'flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border-[1.5px] border-emerald-600 bg-emerald-50 px-3.5 py-2.5 text-left'
            : 'flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left hover:border-slate-300',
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
              renderActivityCards();
            },
          },
        });
      }),
    );
  }
  renderActivityCards();

  const goalWrap = createEl('div', { className: 'grid gap-2' });
  function renderGoalChips(): void {
    replaceContent(
      goalWrap,
      (Object.keys(COPY.goalLabels) as NutritionGoal[]).map((key) => {
        const active = goal === key;
        return createEl('button', {
          className: active
            ? 'flex min-h-11 items-center gap-2 rounded-xl border-[1.5px] border-emerald-600 bg-emerald-50 px-3.5 py-2 text-left text-xs font-bold text-emerald-800'
            : 'flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-xs font-medium text-slate-700',
          attrs: { type: 'button', 'aria-pressed': String(active) },
          children: [active ? createLucideIcon(Check, { size: 15 }) : null, COPY.goalLabels[key]],
          on: {
            click: () => {
              goal = key;
              renderGoalChips();
            },
          },
        });
      }),
    );
  }
  renderGoalChips();

  const cityHelper = createEl('p', {
    className: 'mt-1 text-xs font-medium text-slate-600',
  });

  const citySelect = createEl('select', {
    id: 'prof-city',
    className:
      'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none',
    children: cities.map((c) =>
      createEl('option', {
        attrs: { value: c.id, selected: c.id === cityId ? true : undefined },
        text: `${c.name} (×${c.priceIndex})`,
      }),
    ),
    on: {
      change: () => {
        cityId = citySelect.value;
        updateCityHelper();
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

  const submitBtn = createButton({
    label: 'Hitung Status Gizi',
    variant: 'primary',
    type: 'submit',
    icon: ArrowRight,
    iconPosition: 'right',
    fullWidth: true,
  });

  const formEl = createEl('form', {
    className: 'mt-4 space-y-5',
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
          return;
        }
        if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 300) {
          weightField.setError('Berat badan harus antara 20–300 kg.');
          return;
        }
        if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
          heightField.setError('Tinggi badan harus antara 100–250 cm.');
          return;
        }
        if (!Number.isFinite(age) || age < 10 || age > 100) {
          ageField.setError('Usia harus antara 10–100 tahun.');
          return;
        }
        if (!Number.isFinite(monthlyBudgetIdr) || monthlyBudgetIdr < 0) {
          budgetField.setError('Budget bulanan harus >= Rp0.');
          return;
        }

        submitBtn.disabled = true;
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
        submitBtn.disabled = false;

        if (saved.error || !saved.data) {
          showToast({ message: saved.error ?? COPY.errors.unknown });
          return;
        }

        window.location.href = '/hasil.html';
      },
    },
    children: [
      nameField.wrapper,
      createEl('div', {
        className: 'grid grid-cols-2 gap-3',
        children: [weightField.wrapper, heightField.wrapper],
      }),
      ageField.wrapper,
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
      submitBtn,
    ],
  });

  const logoutCard = createEl('div', {
    className:
      'mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4',
    children: [
      createEl('div', {
        children: [
          createEl('p', {
            className: 'text-xs font-bold text-slate-900',
            text: userRes.data?.email ?? 'Sesi Lokal',
          }),
          createEl('p', {
            className: 'text-xs text-slate-500',
            text: 'Keluar atau ganti akun demo',
          }),
        ],
      }),
      createButton({
        label: 'Keluar',
        variant: 'secondary',
        icon: LogOut,
        onClick: async () => {
          await signOut();
          window.location.href = '/masuk.html';
        },
      }),
    ],
  });

  const container = createEl('div', {
    className: 'mx-auto max-w-md px-4 pt-5 pb-24',
    children: [
      createEl('div', {
        className: 'flex items-center justify-between gap-3',
        children: [
          createEl('div', {
            children: [
              createEl('h2', {
                className: 'text-2xl font-extrabold text-slate-900',
                text: 'Kenalan dulu, yuk!',
              }),
              createEl('p', {
                className: 'mt-1 text-xs leading-relaxed text-slate-600',
                text: 'Dipakai buat hitung IMT, target kalori harian, dan jatah budget makanmu.',
              }),
            ],
          }),
          createSiNasiIllustration(60),
        ],
      }),
      formEl,
      logoutCard,
    ],
  });

  replaceContent(root, [header, container, createBottomNav('profil')]);
}

void initPage();
