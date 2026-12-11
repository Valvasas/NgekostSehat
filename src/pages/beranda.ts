import '../styles/main.css';
import { ArrowRight, Check, MapPin, RefreshCw, TriangleAlert, Utensils, X } from 'lucide';
import { getCurrentUser, signInAsDemoJudge } from '../api/auth';
import { deleteMyMealLog, fetchMyMealLogs, upsertMyMealLog } from '../api/logs';
import { fetchCities, fetchMenusByCity } from '../api/menus';
import { fetchMyProfile } from '../api/profile';
import {
  createAppHeader,
  createBadge,
  createBottomNav,
  createButton,
  createEmptyState,
  createInputField,
  createMealCard,
  createMiKritingIllustration,
  createSiNasiIllustration,
  createSkeletonList,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { formatAngka, formatKalori, formatRupiah, toLocalISODate } from '../lib/format';
import {
  adjustPriceByCityIndex,
  buildDailyPlan,
  calculateDailyBudget,
  calculateNutritionProfile,
  listAlternativeMenusForSlot,
} from '../services';
import type {
  City,
  CookingModePreference,
  DailyPlanResult,
  MealLog,
  MenuItem,
  PlannedMenuSlot,
  PlanSlotType,
  UserProfile,
} from '../types/domain';

const root = document.getElementById('app');

function getDateDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return toLocalISODate(d);
}

async function initPage(): Promise<void> {
  if (!root) return;

  const header = createAppHeader({ title: 'Racik Paket Harian' });
  const loadingWrap = createEl('div', {
    className: 'mx-auto max-w-md px-4 py-6',
    children: [createSkeletonList(3, COPY.states.loadingMenu)],
  });
  replaceContent(root, [header, loadingWrap, createBottomNav('beranda')]);

  const userRes = await getCurrentUser();
  if (!userRes.data) {
    await signInAsDemoJudge();
  }

  const [profileRes, citiesRes] = await Promise.all([fetchMyProfile(), fetchCities()]);
  const profile: UserProfile = profileRes.data ?? {
    id: 'guest',
    displayName: 'Raka',
    sex: 'pria',
    age: 19,
    heightCm: 165,
    weightKg: 58,
    activityLevel: 'ringan',
    goal: 'jaga',
    monthlyBudgetIdr: 750_000,
    cityId: citiesRes.data?.find((c) => c.name === 'Indramayu')?.id ?? '',
  };

  const cities: City[] = citiesRes.data ?? [];
  const activeCity = cities.find((c) => c.id === profile.cityId) ??
    cities.find((c) => c.name === 'Indramayu') ?? {
      id: profile.cityId,
      name: COPY.brand.locationDefault,
      province: 'Jawa Barat',
      priceIndex: 1,
    };

  const todayStr = toLocalISODate();
  const sevenDaysAgoStr = getDateDaysAgo(7);

  const [menusRes, logsRes] = await Promise.all([
    fetchMenusByCity(activeCity.id),
    fetchMyMealLogs(sevenDaysAgoStr, todayStr),
  ]);

  if (!menusRes.data) {
    replaceContent(root, [
      header,
      createEl('div', {
        className: 'mx-auto max-w-md px-4 py-8',
        children: [
          createEmptyState({
            variant: 'error',
            description: menusRes.error ?? COPY.states.offlineSubtitle,
            onAction: () => {
              window.location.reload();
            },
          }),
        ],
      }),
      createBottomNav('beranda'),
    ]);
    return;
  }

  const allMenus: MenuItem[] = menusRes.data;
  let recentLogs: MealLog[] = logsRes.data ?? [];
  const nutrition = calculateNutritionProfile({
    sex: profile.sex,
    weightKg: profile.weightKg,
    heightCm: profile.heightCm,
    age: profile.age,
    activityLevel: profile.activityLevel,
    goal: profile.goal,
  });

  let dailyBudgetIdr = calculateDailyBudget(profile.monthlyBudgetIdr) || 25_000;
  let cookingMode: CookingModePreference = 'campur';
  let currentPlan: DailyPlanResult = buildDailyPlan({
    menus: allMenus,
    dailyBudgetIdr,
    targetCalories: nutrition.targetCalories,
    priceIndex: activeCity.priceIndex,
    cookingMode,
    recentLogs,
    referenceDate: todayStr,
  });

  const modalMount = createEl('div');
  const mainContainer = createEl('div', {
    className: 'mx-auto max-w-md space-y-4 px-4 pt-4 pb-24',
  });

  function recomputePlan(): void {
    currentPlan = buildDailyPlan({
      menus: allMenus,
      dailyBudgetIdr,
      targetCalories: nutrition.targetCalories,
      priceIndex: activeCity.priceIndex,
      cookingMode,
      recentLogs,
      referenceDate: todayStr,
    });
    renderContent();
  }

  function closeModal(): void {
    replaceContent(modalMount, []);
    document.body.style.overflow = '';
  }

  function openRecipeSheet(slotData: PlannedMenuSlot): void {
    const { menu, effectivePriceIdr } = slotData;
    const stepsToShow = menu.steps.slice(0, 5);

    const closeBtn = createEl('button', {
      className:
        'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
      attrs: { type: 'button', 'aria-label': COPY.actions.close },
      children: [createLucideIcon(X, { size: 18 })],
      on: { click: closeModal },
    });

    const sheet = createEl('div', {
      className:
        'relative max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl border-t-[1.5px] border-x-[1.5px] border-slate-900 bg-white p-5 pb-8 shadow-2xl sm:rounded-3xl sm:border-[1.5px]',
      attrs: {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'recipe-sheet-title',
      },
      children: [
        createEl('div', {
          className: 'flex items-start justify-between gap-3',
          children: [
            createEl('div', {
              children: [
                createEl('p', {
                  className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
                  text: `${COPY.mealSlotLabels[slotData.slot]} · ${menu.tags.includes('beli_jadi') ? 'Beli jadi' : 'Masak sendiri'}`,
                }),
                createEl('h2', {
                  id: 'recipe-sheet-title',
                  className: 'mt-0.5 text-xl font-extrabold text-slate-900',
                  text: menu.name,
                }),
              ],
            }),
            closeBtn,
          ],
        }),
        createEl('div', {
          className:
            'mt-3 flex items-center justify-between rounded-2xl border border-slate-200 bg-amber-50/70 px-4 py-3',
          children: [
            createSiNasiIllustration(52),
            createEl('div', {
              className: 'grid grid-cols-3 gap-3 text-center tabular-nums',
              children: [
                { label: 'Estimasi', value: formatRupiah(effectivePriceIdr) },
                { label: 'Kalori', value: formatKalori(menu.kcal) },
                { label: 'Protein', value: `${Math.round(menu.proteinG)} g` },
              ].map((stat) =>
                createEl('div', {
                  children: [
                    createEl('p', {
                      className: 'text-[10px] font-bold uppercase text-slate-500',
                      text: stat.label,
                    }),
                    createEl('p', {
                      className: 'text-sm font-extrabold text-slate-900',
                      text: stat.value,
                    }),
                  ],
                }),
              ),
            }),
          ],
        }),
        createEl('div', {
          className: 'mt-4',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between',
              children: [
                createEl('h3', {
                  className: 'text-sm font-bold text-slate-900',
                  text: 'Bahan & estimasi harga',
                }),
                createBadge(`${activeCity.name} ×${activeCity.priceIndex}`, 'sky'),
              ],
            }),
            createEl('ul', {
              className:
                'mt-2 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5',
              children: menu.ingredients.map((ing) =>
                createEl('li', {
                  className: 'flex items-center justify-between py-2.5 text-xs',
                  children: [
                    createEl('span', {
                      className: 'font-medium text-slate-800',
                      text: `${ing.name} (${ing.amount})`,
                    }),
                    createEl('span', {
                      className: 'font-bold text-slate-900 tabular-nums',
                      text: formatRupiah(
                        adjustPriceByCityIndex(ing.estimatedPriceIdr, activeCity.priceIndex),
                      ),
                    }),
                  ],
                }),
              ),
            }),
          ],
        }),
        createEl('div', {
          className: 'mt-4',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between',
              children: [
                createEl('h3', {
                  className: 'text-sm font-bold text-slate-900',
                  text: 'Cara menyiapkan',
                }),
                createEl('span', {
                  className: 'font-hand text-xl text-emerald-700',
                  text: 'maks. 5 langkah',
                }),
              ],
            }),
            createEl('ol', {
              className: 'mt-2 space-y-2',
              children: stepsToShow.map((stepText, index) =>
                createEl('li', {
                  className: 'flex items-start gap-2.5 text-xs leading-relaxed text-slate-700',
                  children: [
                    createEl('span', {
                      className:
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-extrabold text-emerald-800',
                      text: String(index + 1),
                    }),
                    createEl('span', { text: stepText }),
                  ],
                }),
              ),
            }),
          ],
        }),
        createEl('a', {
          className:
            'mt-5 flex min-h-11 items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100',
          attrs: { href: '/lokasi.html' },
          children: [
            createEl('span', {
              className: 'inline-flex items-center gap-2',
              children: [
                createLucideIcon(MapPin, { size: 15, className: 'text-emerald-700' }),
                'Nggak sempat masak? Cari warung terdekat',
              ],
            }),
            createLucideIcon(ArrowRight, { size: 15 }),
          ],
        }),
      ],
    });

    const backdrop = createEl('div', {
      className:
        'fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4',
      on: {
        click: (e) => {
          if (e.target === backdrop) closeModal();
        },
        keydown: (e) => {
          if ((e as KeyboardEvent).key === 'Escape') closeModal();
        },
      },
      children: [sheet],
    });

    document.body.style.overflow = 'hidden';
    replaceContent(modalMount, [backdrop]);
    closeBtn.focus();
  }

  function openSwapSheet(slot: PlanSlotType): void {
    if (currentPlan.status !== 'ok') return;
    const currentSlotData = currentPlan.slots[slot];
    let filter: 'semua' | 'beli_jadi' | 'masak_sendiri' | 'protein_tinggi' = 'semua';
    let selectedMenuId = currentSlotData.menu.id;

    const listWrap = createEl('div', { className: 'mt-3 space-y-2' });
    const previewEl = createEl('div', {
      className:
        'mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs tabular-nums',
    });

    const closeBtn = createEl('button', {
      className:
        'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700',
      attrs: { type: 'button', 'aria-label': COPY.actions.close },
      children: [createLucideIcon(X, { size: 18 })],
      on: { click: closeModal },
    });

    function renderSwapList(): void {
      if (currentPlan.status !== 'ok') return;
      const options = listAlternativeMenusForSlot({
        menus: allMenus,
        slot,
        slotBudgetIdr: currentSlotData.allocatedBudgetIdr,
        slotTargetCalories: currentSlotData.targetCalories,
        currentMenuId: currentSlotData.menu.id,
        priceIndex: activeCity.priceIndex,
        filter,
        recentLogs,
        referenceDate: todayStr,
      });

      const items = options.map((opt) => {
        const isSelected = opt.menu.id === selectedMenuId;
        const statusBadge = opt.isCurrent
          ? createBadge('Saat ini', 'sky')
          : !opt.fitsBudget
            ? createBadge('Lewat alokasi', 'red')
            : opt.priceDiffFromBudget < 0
              ? createBadge(`Hemat ${formatRupiah(Math.abs(opt.priceDiffFromBudget))}`, 'amber')
              : createBadge('Pas budget', 'emerald');

        return createEl('button', {
          className: isSelected
            ? 'flex min-h-11 w-full items-start justify-between gap-3 rounded-2xl border-[1.5px] border-emerald-600 bg-emerald-50 p-3 text-left'
            : 'flex min-h-11 w-full items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left hover:border-slate-300',
          attrs: { type: 'button', 'aria-pressed': String(isSelected) },
          on: {
            click: () => {
              selectedMenuId = opt.menu.id;
              renderSwapList();
            },
          },
          children: [
            createEl('div', {
              className: 'min-w-0',
              children: [
                createEl('p', {
                  className: 'text-sm font-bold text-slate-900',
                  text: opt.menu.name,
                }),
                createEl('p', {
                  className: 'mt-0.5 text-xs text-slate-600 tabular-nums',
                  text: `${formatKalori(opt.menu.kcal)} · ${Math.round(opt.menu.proteinG)} g protein`,
                }),
              ],
            }),
            createEl('div', {
              className: 'flex shrink-0 flex-col items-end gap-1',
              children: [
                createEl('span', {
                  className: opt.fitsBudget
                    ? 'text-sm font-extrabold text-slate-900 tabular-nums'
                    : 'text-sm font-extrabold text-red-600 tabular-nums',
                  text: formatRupiah(opt.effectivePriceIdr),
                }),
                statusBadge,
              ],
            }),
          ],
        });
      });

      replaceContent(listWrap, items);

      const pickedOption = options.find((o) => o.menu.id === selectedMenuId) ?? options[0];
      if (pickedOption) {
        const otherPrice = currentPlan.totalPriceIdr - currentSlotData.effectivePriceIdr;
        const otherKcal = currentPlan.totalKcal - currentSlotData.menu.kcal;
        const nextTotalPrice = otherPrice + pickedOption.effectivePriceIdr;
        const nextTotalKcal = otherKcal + pickedOption.menu.kcal;

        replaceContent(previewEl, [
          createEl('span', { className: 'font-semibold text-slate-600', text: 'Total paket baru' }),
          createEl('span', {
            className:
              nextTotalPrice <= dailyBudgetIdr
                ? 'font-extrabold text-emerald-700'
                : 'font-extrabold text-red-600',
            text: `${formatRupiah(nextTotalPrice)} · ${formatKalori(nextTotalKcal)}`,
          }),
        ]);
      }
    }

    const filterRow = createEl('div', { className: 'mt-3 flex flex-wrap gap-1.5' });
    const filters = [
      { key: 'semua', label: 'Semua' },
      { key: 'beli_jadi', label: 'Beli jadi' },
      { key: 'masak_sendiri', label: 'Masak sendiri' },
      { key: 'protein_tinggi', label: 'Protein tinggi' },
    ] as const;

    function renderFilterPills(): void {
      replaceContent(
        filterRow,
        filters.map((f) =>
          createEl('button', {
            className:
              filter === f.key
                ? 'min-h-11 rounded-full border-[1.5px] border-emerald-600 bg-emerald-50 px-3.5 text-xs font-bold text-emerald-700'
                : 'min-h-11 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-600',
            attrs: { type: 'button', 'aria-pressed': String(filter === f.key) },
            text: f.label,
            on: {
              click: () => {
                filter = f.key;
                renderFilterPills();
                renderSwapList();
              },
            },
          }),
        ),
      );
    }

    renderFilterPills();
    renderSwapList();

    const applyBtn = createButton({
      label: 'Pakai Menu Ini',
      variant: 'primary',
      fullWidth: true,
      className: 'mt-3',
      onClick: () => {
        if (currentPlan.status !== 'ok') return;
        const chosen = allMenus.find((m) => m.id === selectedMenuId);
        if (!chosen) return;
        const nextEffectivePrice = adjustPriceByCityIndex(chosen.priceIdr, activeCity.priceIndex);
        const nextSlots = {
          ...currentPlan.slots,
          [slot]: {
            ...currentPlan.slots[slot],
            effectivePriceIdr: nextEffectivePrice,
            menu: chosen,
          },
        };
        const nextTotalPrice =
          nextSlots.sarapan.effectivePriceIdr +
          nextSlots.siang.effectivePriceIdr +
          nextSlots.malam.effectivePriceIdr;

        currentPlan = {
          status: 'ok',
          slots: nextSlots,
          totalPriceIdr: nextTotalPrice,
          remainingBudgetIdr: Math.max(0, dailyBudgetIdr - nextTotalPrice),
          totalKcal:
            nextSlots.sarapan.menu.kcal + nextSlots.siang.menu.kcal + nextSlots.malam.menu.kcal,
          totalProteinG:
            nextSlots.sarapan.menu.proteinG +
            nextSlots.siang.menu.proteinG +
            nextSlots.malam.menu.proteinG,
        };
        closeModal();
        renderContent();
        showToast({ message: `Menu ${COPY.mealSlotLabels[slot]} diganti ke ${chosen.name}` });
      },
    });

    const sheet = createEl('div', {
      className:
        'relative max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl border-t-[1.5px] border-x-[1.5px] border-slate-900 bg-white p-5 pb-8 shadow-2xl sm:rounded-3xl sm:border-[1.5px]',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'swap-sheet-title' },
      children: [
        createEl('div', {
          className: 'flex items-start justify-between gap-3',
          children: [
            createEl('div', {
              children: [
                createEl('p', {
                  className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
                  text: `${COPY.mealSlotLabels[slot]} · ALOKASI ${formatRupiah(currentSlotData.allocatedBudgetIdr)}`,
                }),
                createEl('h2', {
                  id: 'swap-sheet-title',
                  className: 'mt-0.5 text-lg font-extrabold text-slate-900',
                  text: `Ganti menu ${COPY.mealSlotLabels[slot].toLowerCase()}`,
                }),
              ],
            }),
            closeBtn,
          ],
        }),
        filterRow,
        listWrap,
        previewEl,
        applyBtn,
      ],
    });

    const backdrop = createEl('div', {
      className:
        'fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4',
      on: {
        click: (e) => {
          if (e.target === backdrop) closeModal();
        },
        keydown: (e) => {
          if ((e as KeyboardEvent).key === 'Escape') closeModal();
        },
      },
      children: [sheet],
    });

    document.body.style.overflow = 'hidden';
    replaceContent(modalMount, [backdrop]);
    closeBtn.focus();
  }

  function renderContent(): void {
    const todayLogs = recentLogs.filter((l) => l.logDate === todayStr);

    const greetingCard = createEl('section', {
      className: 'sketch-card-emerald rounded-2xl bg-white p-4',
      children: [
        createEl('div', {
          className: 'flex items-center justify-between gap-3',
          children: [
            createEl('div', {
              children: [
                createEl('h2', {
                  className: 'text-xl font-extrabold text-slate-900',
                  text: `Hai, ${profile.displayName}!`,
                }),
                createEl('p', {
                  className: 'mt-0.5 text-xs text-slate-600',
                  text: COPY.characters.siNasi.greeting,
                }),
              ],
            }),
            createSiNasiIllustration(58),
          ],
        }),
        createEl('div', {
          className:
            'mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs',
          children: [
            createEl('span', {
              className: 'font-bold text-emerald-800',
              text: `${todayLogs.length}/3 piring hari ini tercatat`,
            }),
            createEl('a', {
              className: 'font-bold text-emerald-700 underline',
              attrs: { href: '/dashboard.html' },
              text: 'Lihat dashboard →',
            }),
          ],
        }),
      ],
    });

    const budgetInput = createInputField({
      id: 'daily-budget-input',
      name: 'dailyBudgetIdr',
      label: 'Budget makan hari ini',
      type: 'number',
      value: String(dailyBudgetIdr),
      prefix: 'Rp',
      min: 0,
      step: 1000,
      inputMode: 'numeric',
    });

    const presetChips = createEl('div', {
      className: 'mt-2 flex flex-wrap gap-1.5',
      children: [
        { val: 8000, label: '8rb (uji mepet)' },
        { val: 15000, label: '15rb' },
        { val: 20000, label: '20rb' },
        { val: 25000, label: '25rb' },
        { val: 30000, label: '30rb' },
      ].map((p) => {
        const active = dailyBudgetIdr === p.val;
        return createEl('button', {
          className: active
            ? 'min-h-11 rounded-full border-[1.5px] border-emerald-600 bg-emerald-50 px-3 text-xs font-bold text-emerald-700'
            : 'min-h-11 rounded-full border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700',
          attrs: { type: 'button', 'aria-pressed': String(active) },
          text: p.label,
          on: {
            click: () => {
              dailyBudgetIdr = p.val;
              budgetInput.input.value = String(p.val);
              recomputePlan();
            },
          },
        });
      }),
    });

    const modeChips = createEl('div', {
      className: 'mt-2 flex flex-wrap gap-2',
      children: (
        [
          { key: 'campur', label: 'Campur' },
          { key: 'masak_sendiri', label: 'Masak sendiri' },
          { key: 'beli_jadi', label: 'Beli jadi' },
        ] as const
      ).map((m) => {
        const active = cookingMode === m.key;
        return createEl('button', {
          className: active
            ? 'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-emerald-600 bg-emerald-50 px-3.5 text-xs font-bold text-emerald-700'
            : 'inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700',
          attrs: { type: 'button', 'aria-pressed': String(active) },
          children: [active ? createLucideIcon(Check, { size: 14 }) : null, m.label],
          on: {
            click: () => {
              cookingMode = m.key;
              recomputePlan();
            },
          },
        });
      }),
    });

    const controlCard = createEl('section', {
      className: 'rounded-2xl border border-slate-200 bg-white p-4',
      children: [
        createEl('form', {
          className: 'space-y-3',
          on: {
            submit: (e) => {
              e.preventDefault();
              const val = Number(budgetInput.input.value);
              if (!Number.isFinite(val) || val < 0) {
                budgetInput.setError('Masukkan nominal budget yang valid.');
                return;
              }
              dailyBudgetIdr = val;
              recomputePlan();
            },
          },
          children: [
            budgetInput.wrapper,
            presetChips,
            createEl('div', {
              children: [
                createEl('p', {
                  className: 'text-xs font-bold text-slate-700',
                  text: 'Mau makan gimana hari ini?',
                }),
                modeChips,
              ],
            }),
            createEl('div', {
              className: 'flex items-center justify-between text-xs text-slate-600 tabular-nums',
              children: [
                createEl('span', { text: `Target ${formatKalori(nutrition.targetCalories)}` }),
                createEl('span', { text: `${activeCity.name} ×${activeCity.priceIndex}` }),
              ],
            }),
            createButton({
              label: 'Racik Paket Makan',
              variant: 'accent',
              type: 'submit',
              icon: ArrowRight,
              iconPosition: 'right',
              fullWidth: true,
            }),
          ],
        }),
      ],
    });

    let planSection: HTMLElement;

    if (currentPlan.status === 'ok') {
      const { slots, totalPriceIdr, remainingBudgetIdr, totalKcal, totalProteinG } = currentPlan;
      const kcalRatio = Math.min(100, Math.round((totalKcal / nutrition.targetCalories) * 100));

      const summaryCard = createEl('section', {
        id: 'paket',
        className: 'sketch-card-emerald rounded-2xl bg-emerald-50/70 p-4',
        children: [
          createEl('div', {
            className: 'flex items-start justify-between gap-2',
            children: [
              createEl('div', {
                children: [
                  createEl('p', {
                    className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
                    text: 'TOTAL PAKET 3X MAKAN',
                  }),
                  createEl('p', {
                    className: 'mt-0.5 text-3xl font-extrabold text-slate-900 tabular-nums',
                    text: formatRupiah(totalPriceIdr),
                  }),
                  createEl('p', {
                    className: 'text-xs font-medium text-slate-600 tabular-nums',
                    text: `dari budget ${formatRupiah(dailyBudgetIdr)} · sisa ${formatRupiah(remainingBudgetIdr)}`,
                  }),
                ],
              }),
              createButton({
                label: 'Racik ulang',
                variant: 'ghost',
                icon: RefreshCw,
                onClick: recomputePlan,
              }),
            ],
          }),
          createEl('div', {
            className: 'mt-3 space-y-1.5',
            children: [
              createEl('div', {
                className: 'flex justify-between text-xs font-semibold text-slate-700 tabular-nums',
                children: [
                  createEl('span', { text: 'Kalori paket' }),
                  createEl('span', {
                    text: `${formatKalori(totalKcal)} / ${formatKalori(nutrition.targetCalories)} (${kcalRatio}%)`,
                  }),
                ],
              }),
              createEl('div', {
                className: 'h-2 w-full overflow-hidden rounded-full bg-white',
                children: [
                  createEl('div', {
                    className: 'h-full rounded-full bg-emerald-600',
                    attrs: { style: `width: ${kcalRatio}%` },
                  }),
                ],
              }),
              createEl('p', {
                className: 'text-xs font-medium text-slate-600 tabular-nums',
                text: `Total protein harian: ${formatAngka(totalProteinG, 0)} g`,
              }),
            ],
          }),
        ],
      });

      const cards = (['sarapan', 'siang', 'malam'] as const).map((slotKey) => {
        const slotData = slots[slotKey];
        const existingLog = todayLogs.find((l) => l.mealType === slotKey);
        return createMealCard({
          slotData,
          isEaten: Boolean(existingLog),
          onSeeRecipe: openRecipeSheet,
          onSwapMenu: openSwapSheet,
          onToggleEaten: async (item, nextEaten) => {
            if (nextEaten) {
              const saved = await upsertMyMealLog({
                logDate: todayStr,
                mealType: item.slot,
                menuId: item.menu.id,
                priceIdr: item.effectivePriceIdr,
                kcal: item.menu.kcal,
              });
              if (saved.error || !saved.data) {
                showToast({ message: saved.error ?? COPY.errors.unknown });
                return;
              }
              const createdLog = saved.data;
              recentLogs = [
                ...recentLogs.filter((l) => !(l.logDate === todayStr && l.mealType === item.slot)),
                createdLog,
              ];
              renderContent();
              showToast({
                message: `${COPY.mealSlotLabels[item.slot]} tercatat · ${formatRupiah(item.effectivePriceIdr)}`,
                actionLabel: COPY.actions.undo,
                onAction: async () => {
                  await deleteMyMealLog(createdLog.id);
                  recentLogs = recentLogs.filter((l) => l.id !== createdLog.id);
                  renderContent();
                },
              });
            } else if (existingLog) {
              await deleteMyMealLog(existingLog.id);
              recentLogs = recentLogs.filter((l) => l.id !== existingLog.id);
              renderContent();
              showToast({ message: `Catatan ${COPY.mealSlotLabels[item.slot]} dibatalkan.` });
            }
          },
        });
      });

      planSection = createEl('div', {
        className: 'space-y-3',
        children: [summaryCard, ...cards],
      });
    } else if (currentPlan.status === 'budget_too_low') {
      // State B5 Figma: Budget terlalu rendah (Mi Kriting vs Si Nasi + opsi solusi)
      const minBudget = currentPlan.minimumDailyBudgetIdr;
      const kekurangan = currentPlan.kekurangan;

      planSection = createEl('section', {
        id: 'paket',
        className: 'space-y-3',
        children: [
          createEl('div', {
            className: 'sketch-card-amber rounded-2xl bg-amber-50 p-4',
            attrs: { role: 'alert' },
            children: [
              createEl('div', {
                className: 'flex items-center gap-2 text-red-700',
                children: [
                  createLucideIcon(TriangleAlert, { size: 18 }),
                  createEl('h3', {
                    className: 'text-sm font-extrabold',
                    text: `Budget kurang ${formatRupiah(kekurangan)} untuk 3x makan penuh`,
                  }),
                ],
              }),
              createEl('p', {
                className: 'mt-1.5 text-xs leading-relaxed text-slate-700',
                text: `${formatRupiah(dailyBudgetIdr)} belum cukup memenuhi ketiga slot di ${activeCity.name}. Minimum realistis 3x makan bergizi saat ini sekitar ${formatRupiah(minBudget)}/hari.`,
              }),
            ],
          }),
          createEl('div', {
            className: 'rounded-2xl border border-slate-200 bg-white p-4 space-y-3',
            children: [
              createEl('div', {
                className: 'flex items-center gap-3 rounded-xl bg-amber-50 p-3',
                children: [
                  createMiKritingIllustration(48),
                  createEl('div', {
                    children: [
                      createEl('p', {
                        className: 'text-xs font-bold text-amber-800',
                        text: COPY.characters.miKriting.name,
                      }),
                      createEl('p', {
                        className: 'text-xs text-slate-800',
                        text: `“${COPY.characters.miKriting.temptation}”`,
                      }),
                    ],
                  }),
                ],
              }),
              createEl('div', {
                className: 'flex items-center gap-3 rounded-xl bg-emerald-50 p-3',
                children: [
                  createSiNasiIllustration(48),
                  createEl('div', {
                    children: [
                      createEl('p', {
                        className: 'text-xs font-bold text-emerald-800',
                        text: COPY.characters.siNasi.name,
                      }),
                      createEl('p', {
                        className: 'text-xs text-slate-800',
                        text: `“Tunggu! Pilih salah satu opsi pemulihan di bawah supaya tetap dapat gizi seimbang.”`,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          createEl('div', {
            className: 'rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5',
            children: [
              createEl('h3', {
                className: 'text-sm font-bold text-slate-900',
                text: 'Pilih solusi cepat',
              }),
              createButton({
                label: `Naikkan ke minimum ${formatRupiah(minBudget)}/hari`,
                variant: 'primary',
                fullWidth: true,
                onClick: () => {
                  dailyBudgetIdr = minBudget;
                  budgetInput.input.value = String(minBudget);
                  recomputePlan();
                },
              }),
              createButton({
                label: 'Coba mode Masak Sendiri hemat',
                variant: 'secondary',
                icon: Utensils,
                fullWidth: true,
                onClick: () => {
                  cookingMode = 'masak_sendiri';
                  dailyBudgetIdr = Math.max(dailyBudgetIdr, minBudget);
                  budgetInput.input.value = String(dailyBudgetIdr);
                  recomputePlan();
                },
              }),
              createEl('a', {
                className:
                  'flex min-h-11 items-center justify-center rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50',
                attrs: { href: '/profil-gizi.html' },
                text: 'Sesuaikan budget bulanan di Profil',
              }),
            ],
          }),
        ],
      });
    } else {
      planSection = createEmptyState({
        title: 'Menu untuk slot ini belum tersedia',
        description: 'Coba pilih kota Indramayu atau ubah mode masak ke Campur.',
        actionLabel: 'Reset ke Campur',
        onAction: () => {
          cookingMode = 'campur';
          recomputePlan();
        },
      });
    }

    const cacheNoticeEl = menusRes.fromCache
      ? createEl('p', {
          className:
            'rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800',
          text: COPY.states.cacheNotice,
        })
      : null;

    replaceContent(mainContainer, [cacheNoticeEl, greetingCard, controlCard, planSection]);
  }

  renderContent();
  replaceContent(root, [header, mainContainer, modalMount, createBottomNav('beranda')]);
}

void initPage();
