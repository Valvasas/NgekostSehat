import '../styles/main.css';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Droplets,
  Flame,
  HelpCircle,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  ShoppingCart,
  SlidersHorizontal,
  Timer,
  TriangleAlert,
  Utensils,
  Wallet,
  X,
} from 'lucide';
import { getCurrentUser, signInAsDemoJudge } from '../api/auth';
import { fetchFoodPrices } from '../api/foodPrices';
import { deleteMyMealLog, fetchMyMealLogs, upsertMyMealLog } from '../api/logs';
import { fetchCities, fetchMenusByCity } from '../api/menus';
import { fetchMyProfile } from '../api/profile';
import {
  createAppShell,
  createBadge,
  createButton,
  createEmptyState,
  createInputField,
  createIsiPiringku3DPlateWidget,
  createMealCard,
  createMiKritingIllustration,
  createSiNasiIllustration,
  createSkeletonList,
  showToast,
  startGuidedTour,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { getMenuPhoto } from '../lib/foodPhotos';
import { formatAngka, formatKalori, formatRupiah, toLocalISODate } from '../lib/format';
import { DAILY_WATER_TARGET, getWaterCups, setWaterCups } from '../lib/hydration';
import { animateNumber, triggerErrorShake } from '../lib/motion';
import {
  DIETARY_RESTRICTION_OPTIONS,
  getKostPreferences,
  KOST_EQUIPMENT_OPTIONS,
  saveKostPreferences,
} from '../lib/preferences';
import {
  adjustPriceByCityIndex,
  buildDailyPlan,
  calculateDailyBudget,
  calculateIsiPiringkuScore,
  calculateNutritionProfile,
  listAlternativeMenusForSlot,
} from '../services';
import type {
  City,
  CookingModePreference,
  DailyPlanResult,
  FoodPriceItem,
  KostPreferences,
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

  replaceContent(root, [
    createAppShell({
      activeTab: 'beranda',
      title: 'Racik Paket Harian',
      subtitle: 'Atur budget dan mode masak untuk tiga piring bergizi hari ini',
      content: createSkeletonList(3, COPY.states.loadingMenu),
    }),
  ]);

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
  const sevenDaysAgoStr = getDateDaysAgo(6);

  const [menusRes, logsRes, pricesRes] = await Promise.all([
    fetchMenusByCity(activeCity.id),
    fetchMyMealLogs(sevenDaysAgoStr, todayStr),
    fetchFoodPrices(),
  ]);

  if (!menusRes.data) {
    replaceContent(root, [
      createAppShell({
        activeTab: 'beranda',
        title: 'Racik Paket Harian',
        content: createEmptyState({
          variant: 'error',
          description: menusRes.error ?? COPY.states.offlineSubtitle,
          onAction: () => {
            window.location.reload();
          },
        }),
      }),
    ]);
    return;
  }

  const allMenus: MenuItem[] = menusRes.data;
  const foodPrices: FoodPriceItem[] = pricesRes.data ?? [];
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
  let kostPrefs: KostPreferences = getKostPreferences(profile.id);
  let justCheckedSlot: PlanSlotType | null = null;
  let prevTotalPriceIdr = 0;
  let currentPlan: DailyPlanResult = buildDailyPlan({
    menus: allMenus,
    dailyBudgetIdr,
    targetCalories: nutrition.targetCalories,
    priceIndex: activeCity.priceIndex,
    cookingMode,
    equipment: kostPrefs.equipment,
    restrictions: kostPrefs.restrictions,
    recentLogs,
    referenceDate: todayStr,
  });

  let waterCups = getWaterCups(todayStr);
  let shuffleCount = 0;
  let mobileFiltersOpen = false;
  let activeTimerId: number | null = null;
  const modalMount = createEl('div');
  const workspaceContainer = createEl('div', { className: 'space-y-4' });

  function clearActiveTimer(): void {
    if (activeTimerId !== null) {
      window.clearInterval(activeTimerId);
      activeTimerId = null;
    }
  }

  function recomputePlan(withToast = false): void {
    if (currentPlan.status === 'ok') {
      prevTotalPriceIdr = currentPlan.totalPriceIdr;
    }
    justCheckedSlot = null;
    currentPlan = buildDailyPlan({
      menus: allMenus,
      dailyBudgetIdr,
      targetCalories: nutrition.targetCalories,
      priceIndex: activeCity.priceIndex,
      cookingMode,
      equipment: kostPrefs.equipment,
      restrictions: kostPrefs.restrictions,
      recentLogs,
      referenceDate: todayStr,
    });
    renderContent();
    if (withToast && currentPlan.status === 'ok') {
      showToast({
        message: `Paket 3× makan siap · ${formatRupiah(currentPlan.totalPriceIdr)} (${formatKalori(currentPlan.totalKcal)})`,
      });
    }
  }

  /**
   * Smart Shuffle untuk tombol "Racik ulang": merotasi kombinasi 3 menu ke alternatif valid lain
   * yang tetap muat di budget dan mematuhi alat masak serta pantangan mahasiswa.
   */
  function shufflePlan(): void {
    if (currentPlan.status !== 'ok') {
      recomputePlan(true);
      return;
    }

    shuffleCount += 1;
    prevTotalPriceIdr = currentPlan.totalPriceIdr;
    const nextSlots = { ...currentPlan.slots };
    let changedCount = 0;

    for (const slot of ['sarapan', 'siang', 'malam'] as const) {
      const slotData = currentPlan.slots[slot];
      const candidates = listAlternativeMenusForSlot({
        menus: allMenus,
        slot,
        slotBudgetIdr: slotData.allocatedBudgetIdr,
        slotTargetCalories: slotData.targetCalories,
        currentMenuId: slotData.menu.id,
        priceIndex: activeCity.priceIndex,
        filter: cookingMode === 'campur' ? 'semua' : cookingMode,
        equipment: kostPrefs.equipment,
        restrictions: kostPrefs.restrictions,
        recentLogs,
        referenceDate: todayStr,
      }).filter((opt) => opt.fitsBudget && !opt.isCurrent);

      if (candidates.length > 0) {
        const picked = candidates[(shuffleCount - 1) % candidates.length];
        if (picked) {
          nextSlots[slot] = {
            ...slotData,
            effectivePriceIdr: picked.effectivePriceIdr,
            menu: picked.menu,
          };
          changedCount += 1;
        }
      }
    }

    const totalPriceIdr =
      nextSlots.sarapan.effectivePriceIdr +
      nextSlots.siang.effectivePriceIdr +
      nextSlots.malam.effectivePriceIdr;

    currentPlan = {
      status: 'ok',
      slots: nextSlots,
      totalPriceIdr,
      remainingBudgetIdr: Math.max(0, dailyBudgetIdr - totalPriceIdr),
      totalKcal:
        nextSlots.sarapan.menu.kcal + nextSlots.siang.menu.kcal + nextSlots.malam.menu.kcal,
      totalProteinG:
        nextSlots.sarapan.menu.proteinG +
        nextSlots.siang.menu.proteinG +
        nextSlots.malam.menu.proteinG,
    };
    justCheckedSlot = null;
    renderContent();
    showToast({
      message:
        changedCount > 0
          ? `Variasi baru diracik! Total ${formatRupiah(totalPriceIdr)} · ${formatKalori(currentPlan.totalKcal)}`
          : 'Ini sudah kombinasi paling pas di budgetmu saat ini.',
    });
  }

  function closeModal(): void {
    clearActiveTimer();
    replaceContent(modalMount, []);
    document.body.style.overflow = '';
  }

  function openShoppingListModal(): void {
    if (currentPlan.status !== 'ok') return;

    const slotsArr = [currentPlan.slots.sarapan, currentPlan.slots.siang, currentPlan.slots.malam];

    const items = slotsArr.flatMap((slotData) =>
      slotData.menu.ingredients.map((ing, idx) => ({
        key: `${slotData.slot}-${idx}-${ing.name}`,
        slotLabel: COPY.mealSlotLabels[slotData.slot],
        name: ing.name,
        amount: ing.amount,
        priceIdr: adjustPriceByCityIndex(ing.estimatedPriceIdr, activeCity.priceIndex),
      })),
    );

    const ownedKeys = new Set<string>();
    const listWrap = createEl('ul', {
      className:
        'mt-3 divide-y divide-[#E4DDD0] rounded-2xl border border-[#E4DDD0] bg-[#FAF8F5] px-3',
    });
    const summaryEl = createEl('div', {
      className:
        'flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs tabular-nums',
    });

    const closeBtn = createEl('button', {
      className:
        'ui-tactile inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-[#D6CFC2] bg-[#FAF8F5] text-slate-700 hover:bg-[#F2EDE4] cursor-pointer',
      attrs: { type: 'button', 'aria-label': COPY.actions.close },
      children: [createLucideIcon(X, { size: 18 })],
      on: { click: closeModal },
    });

    function renderShoppingItems(): void {
      const remainingItems = items.filter((it) => !ownedKeys.has(it.key));
      const remainingCost = remainingItems.reduce((sum, it) => sum + it.priceIdr, 0);
      const totalCost = items.reduce((sum, it) => sum + it.priceIdr, 0);

      replaceContent(summaryEl, [
        createEl('div', {
          children: [
            createEl('p', {
              className: 'font-bold text-emerald-900',
              text: `${remainingItems.length} dari ${items.length} bahan perlu dibeli`,
            }),
            createEl('p', {
              className: 'text-[11px] text-emerald-800',
              text:
                ownedKeys.size > 0
                  ? `Hemat ${formatRupiah(totalCost - remainingCost)} dari stok kost`
                  : 'Centang bahan yang sudah ada di kamar kostmu',
            }),
          ],
        }),
        createEl('p', {
          className: 'text-base font-extrabold text-emerald-800',
          text: formatRupiah(remainingCost),
        }),
      ]);

      replaceContent(
        listWrap,
        items.map((it) => {
          const isOwned = ownedKeys.has(it.key);
          return createEl('li', {
            className: 'py-2.5',
            children: [
              createEl('button', {
                className:
                  'flex min-h-10 w-full items-center justify-between gap-3 text-left cursor-pointer',
                attrs: { type: 'button', 'aria-pressed': String(isOwned) },
                on: {
                  click: () => {
                    if (isOwned) ownedKeys.delete(it.key);
                    else ownedKeys.add(it.key);
                    renderShoppingItems();
                  },
                },
                children: [
                  createEl('div', {
                    className: 'flex min-w-0 items-center gap-2.5',
                    children: [
                      createEl('span', {
                        className:
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-[1.5px] ' +
                          (isOwned
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-400 bg-white'),
                        children: [isOwned ? createLucideIcon(Check, { size: 12 }) : null],
                      }),
                      createEl('div', {
                        className: 'min-w-0',
                        children: [
                          createEl('p', {
                            className:
                              'truncate text-xs font-bold ' +
                              (isOwned ? 'text-slate-400 line-through' : 'text-slate-900'),
                            text: `${it.name} (${it.amount})`,
                          }),
                          createEl('p', {
                            className: 'text-[11px] text-slate-500',
                            text: it.slotLabel,
                          }),
                        ],
                      }),
                    ],
                  }),
                  createEl('span', {
                    className:
                      'shrink-0 text-xs font-bold tabular-nums ' +
                      (isOwned ? 'text-slate-400 line-through' : 'text-slate-900'),
                    text: formatRupiah(it.priceIdr),
                  }),
                ],
              }),
            ],
          });
        }),
      );
    }

    renderShoppingItems();

    const copyBtn = createButton({
      label: 'Salin Daftar ke WhatsApp',
      variant: 'accent',
      icon: Copy,
      fullWidth: true,
      onClick: async () => {
        const toBuy = items.filter((it) => !ownedKeys.has(it.key));
        const total = toBuy.reduce((s, it) => s + it.priceIdr, 0);
        const lines = [
          `Daftar Belanja NgekosSehat (${activeCity.name})`,
          ...toBuy.map((it) => `- ${it.name} (${it.amount}): ${formatRupiah(it.priceIdr)}`),
          `Total estimasi: ${formatRupiah(total)}`,
        ].join('\n');
        try {
          await navigator.clipboard.writeText(lines);
          showToast({ message: 'Daftar belanja disalin! Tinggal tempel ke WhatsApp.' });
        } catch {
          showToast({ message: 'Siap belanja! Total estimasi ' + formatRupiah(total) });
        }
      },
    });

    const sheet = createEl('div', {
      className:
        'anim-sheet-up modal-frame-outer max-h-[90dvh] w-full max-w-lg rounded-t-3xl sm:rounded-3xl',
      attrs: {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'shopping-sheet-title',
      },
      children: [
        createEl('div', {
          className:
            'flex shrink-0 items-start justify-between gap-3 border-b border-[#E4DDD0] bg-white px-5 py-4',
          children: [
            createEl('div', {
              children: [
                createEl('p', {
                  className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
                  text: `OTOMATIS DARI PAKET HARI INI · ${activeCity.name.toUpperCase()}`,
                }),
                createEl('h2', {
                  id: 'shopping-sheet-title',
                  className: 'mt-0.5 text-lg font-extrabold text-slate-900',
                  text: 'Daftar Belanja Pasar',
                }),
              ],
            }),
            closeBtn,
          ],
        }),
        createEl('div', {
          className: 'modal-scroll-body px-5 py-4',
          children: [summaryEl, listWrap],
        }),
        createEl('div', {
          className: 'shrink-0 border-t border-[#E4DDD0] bg-[#FAF8F5] px-5 py-4',
          children: [copyBtn],
        }),
      ],
    });

    const backdrop = createEl('div', {
      className:
        'anim-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 sm:items-center sm:p-4',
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

  function openRecipeSheet(slotData: PlannedMenuSlot): void {
    const { menu, effectivePriceIdr } = slotData;
    const stepsToShow = menu.steps.slice(0, 5);
    const photo = getMenuPhoto(menu);
    const checkedIngs = new Set<number>();
    const checkedSteps = new Set<number>();

    // Timer masak cepat interaktif
    let timerSeconds = 300;
    let timerRunning = false;
    const timerDisplay = createEl('span', {
      className: 'font-mono text-sm font-extrabold text-slate-900 tabular-nums',
      text: '05:00',
    });
    const timerToggleBtn = createEl('button', {
      className:
        'ui-tactile inline-flex min-h-9 items-center gap-1 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer',
      attrs: { type: 'button' },
      children: [createLucideIcon(Play, { size: 13 }), 'Mulai'],
    });

    function formatTimer(sec: number): string {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function syncTimerUi(): void {
      timerDisplay.textContent = formatTimer(timerSeconds);
      replaceContent(timerToggleBtn, [
        createLucideIcon(timerRunning ? Pause : Play, { size: 13 }),
        timerRunning ? 'Jeda' : 'Mulai',
      ]);
    }

    timerToggleBtn.addEventListener('click', () => {
      if (timerRunning) {
        clearActiveTimer();
        timerRunning = false;
        syncTimerUi();
        return;
      }
      if (timerSeconds <= 0) timerSeconds = 300;
      timerRunning = true;
      syncTimerUi();
      activeTimerId = window.setInterval(() => {
        timerSeconds -= 1;
        if (timerSeconds <= 0) {
          timerSeconds = 0;
          clearActiveTimer();
          timerRunning = false;
          showToast({ message: `Timer masak ${menu.name} selesai! Cek masakanmu ya.` });
        }
        syncTimerUi();
      }, 1000);
    });

    const closeBtn = createEl('button', {
      className:
        'ui-tactile inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-[#D6CFC2] bg-[#FAF8F5] text-slate-700 hover:bg-[#F2EDE4] cursor-pointer',
      attrs: { type: 'button', 'aria-label': COPY.actions.close },
      children: [createLucideIcon(X, { size: 18 })],
      on: { click: closeModal },
    });

    const heroPhoto = document.createElement('img');
    heroPhoto.src = photo.src;
    heroPhoto.alt = photo.alt;
    heroPhoto.className = 'h-40 w-full object-cover';

    const ingListEl = createEl('ul', {
      className:
        'mt-2 divide-y divide-[#E4DDD0] rounded-2xl border border-[#E4DDD0] bg-[#FAF8F5] px-3.5',
    });

    function renderIngredients(): void {
      replaceContent(
        ingListEl,
        menu.ingredients.map((ing, idx) => {
          const done = checkedIngs.has(idx);
          return createEl('li', {
            className: 'py-2',
            children: [
              createEl('button', {
                className:
                  'flex min-h-9 w-full items-center justify-between gap-2 text-left text-xs cursor-pointer',
                attrs: { type: 'button', 'aria-pressed': String(done) },
                on: {
                  click: () => {
                    if (done) checkedIngs.delete(idx);
                    else checkedIngs.add(idx);
                    renderIngredients();
                  },
                },
                children: [
                  createEl('span', {
                    className: 'flex items-center gap-2',
                    children: [
                      createEl('span', {
                        className:
                          'flex h-4 w-4 shrink-0 items-center justify-center rounded border ' +
                          (done
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-400 bg-white'),
                        children: [done ? createLucideIcon(Check, { size: 11 }) : null],
                      }),
                      createEl('span', {
                        className: done
                          ? 'font-medium text-slate-400 line-through'
                          : 'font-medium text-slate-800',
                        text: `${ing.name} (${ing.amount})`,
                      }),
                    ],
                  }),
                  createEl('span', {
                    className: 'font-bold text-slate-900 tabular-nums',
                    text: formatRupiah(
                      adjustPriceByCityIndex(ing.estimatedPriceIdr, activeCity.priceIndex),
                    ),
                  }),
                ],
              }),
            ],
          });
        }),
      );
    }
    renderIngredients();

    const stepListEl = createEl('ol', { className: 'mt-2 space-y-2' });
    function renderSteps(): void {
      replaceContent(
        stepListEl,
        stepsToShow.map((stepText, index) => {
          const done = checkedSteps.has(index);
          return createEl('li', {
            children: [
              createEl('button', {
                className:
                  'flex min-h-10 w-full items-start gap-2.5 rounded-xl p-2.5 text-left text-xs leading-relaxed transition-colors cursor-pointer ' +
                  (done
                    ? 'bg-emerald-50 text-slate-400 line-through'
                    : 'bg-[#FAF8F5] text-slate-700 hover:bg-[#F2EDE4]'),
                attrs: { type: 'button', 'aria-pressed': String(done) },
                on: {
                  click: () => {
                    if (done) checkedSteps.delete(index);
                    else checkedSteps.add(index);
                    renderSteps();
                  },
                },
                children: [
                  createEl('span', {
                    className:
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold tabular-nums ' +
                      (done ? 'bg-emerald-700 text-white' : 'bg-emerald-100 text-emerald-800'),
                    children: [done ? createLucideIcon(Check, { size: 11 }) : String(index + 1)],
                  }),
                  createEl('span', { text: stepText }),
                ],
              }),
            ],
          });
        }),
      );
    }
    renderSteps();

    const timerBar = !menu.tags.includes('beli_jadi')
      ? createEl('div', {
          className:
            'mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E4DDD0] bg-[#FAF8F5] px-3.5 py-2.5',
          children: [
            createEl('div', {
              className: 'flex items-center gap-2',
              children: [
                createLucideIcon(Timer, { size: 16, className: 'text-emerald-700' }),
                createEl('span', {
                  className: 'text-xs font-bold text-slate-700',
                  text: 'Timer masak:',
                }),
                timerDisplay,
              ],
            }),
            createEl('div', {
              className: 'flex items-center gap-1.5',
              children: [
                ...[3, 5, 8].map((mins) =>
                  createEl('button', {
                    className:
                      'ui-tactile min-h-9 rounded-lg border border-[#D6CFC2] bg-white px-2.5 text-[11px] font-bold text-slate-700 hover:bg-emerald-50 cursor-pointer',
                    attrs: { type: 'button' },
                    text: `${mins}m`,
                    on: {
                      click: () => {
                        clearActiveTimer();
                        timerRunning = false;
                        timerSeconds = mins * 60;
                        syncTimerUi();
                      },
                    },
                  }),
                ),
                timerToggleBtn,
                createEl('button', {
                  className:
                    'ui-tactile inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-[#D6CFC2] bg-white text-slate-600 hover:bg-[#F2EDE4] cursor-pointer',
                  attrs: { type: 'button', 'aria-label': 'Reset timer' },
                  children: [createLucideIcon(RotateCcw, { size: 13 })],
                  on: {
                    click: () => {
                      clearActiveTimer();
                      timerRunning = false;
                      timerSeconds = 300;
                      syncTimerUi();
                    },
                  },
                }),
              ],
            }),
          ],
        })
      : null;

    const sheet = createEl('div', {
      className:
        'anim-sheet-up modal-frame-outer max-h-[90dvh] w-full max-w-lg rounded-t-3xl sm:rounded-3xl',
      attrs: {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'recipe-sheet-title',
      },
      children: [
        createEl('div', {
          className:
            'flex shrink-0 items-start justify-between gap-3 border-b border-[#E4DDD0] bg-white px-5 py-4',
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
          className: 'modal-scroll-body px-5 py-4',
          children: [
            createEl('div', {
              className: 'overflow-hidden rounded-2xl border-[1.5px] border-slate-900 bg-[#F2EDE4]',
              children: [heroPhoto],
            }),
            createEl('div', {
              className:
                'mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[#E4DDD0] bg-amber-50/70 px-4 py-3',
              children: [
                createSiNasiIllustration(52),
                createEl('div', {
                  className: 'grid grid-cols-3 gap-4 text-center tabular-nums',
                  children: [
                    { label: 'Estimasi', value: formatRupiah(effectivePriceIdr) },
                    { label: 'Kalori', value: formatKalori(menu.kcal) },
                    { label: 'Protein', value: `${Math.round(menu.proteinG)} g` },
                  ].map((stat) =>
                    createEl('div', {
                      children: [
                        createEl('p', {
                          className:
                            'text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500',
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
            timerBar,
            createEl('div', {
              className: 'mt-4',
              children: [
                createEl('div', {
                  className: 'flex items-center justify-between gap-2',
                  children: [
                    createEl('h3', {
                      className: 'text-sm font-bold text-slate-900',
                      text: 'Bahan & estimasi harga (klik untuk centang)',
                    }),
                    createBadge(`${activeCity.name} ×${activeCity.priceIndex}`, 'sky'),
                  ],
                }),
                ingListEl,
                createEl('a', {
                  className:
                    'mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline',
                  attrs: { href: './lokasi.html#harga-pangan' },
                  children: [
                    'Lihat tabel patokan harga pasar Kab. Indramayu',
                    createLucideIcon(ArrowRight, { size: 13 }),
                  ],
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
                      text: 'Cara menyiapkan (klik tiap langkah)',
                    }),
                    createEl('span', {
                      className: 'font-hand text-xl text-emerald-700',
                      text: 'maks. 5 langkah',
                    }),
                  ],
                }),
                stepListEl,
              ],
            }),
            createEl('a', {
              className:
                'ui-tactile mt-5 flex min-h-11 items-center justify-between rounded-2xl border border-[#D6CFC2] bg-[#FAF8F5] px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-[#F2EDE4]',
              attrs: { href: './lokasi.html' },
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
        }),
      ],
    });

    const backdrop = createEl('div', {
      className:
        'anim-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 sm:items-center sm:p-4',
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
    let swapQuery = '';
    let selectedMenuId = currentSlotData.menu.id;

    const searchField = createInputField({
      id: 'swap-search',
      name: 'swapSearch',
      label: 'Cari lauk atau menu',
      type: 'search',
      placeholder: 'Misal: telur, ayam, soto, tempe...',
      onInput: (val) => {
        swapQuery = val.trim().toLowerCase();
        renderSwapList();
      },
    });

    const listWrap = createEl('div', {
      className: 'mt-3 space-y-2',
    });
    const previewEl = createEl('div', {
      className:
        'flex items-center justify-between rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2.5 text-xs tabular-nums',
    });

    const closeBtn = createEl('button', {
      className:
        'ui-tactile inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-[#D6CFC2] bg-[#FAF8F5] text-slate-700 hover:bg-[#F2EDE4] cursor-pointer',
      attrs: { type: 'button', 'aria-label': COPY.actions.close },
      children: [createLucideIcon(X, { size: 18 })],
      on: { click: closeModal },
    });

    function renderSwapList(): void {
      if (currentPlan.status !== 'ok') return;
      const allOptions = listAlternativeMenusForSlot({
        menus: allMenus,
        slot,
        slotBudgetIdr: currentSlotData.allocatedBudgetIdr,
        slotTargetCalories: currentSlotData.targetCalories,
        currentMenuId: currentSlotData.menu.id,
        priceIndex: activeCity.priceIndex,
        filter,
        equipment: kostPrefs.equipment,
        restrictions: kostPrefs.restrictions,
        recentLogs,
        referenceDate: todayStr,
      });

      const options = swapQuery
        ? allOptions.filter((opt) => opt.menu.name.toLowerCase().includes(swapQuery))
        : allOptions;

      const items = options.map((opt) => {
        const isSelected = opt.menu.id === selectedMenuId;
        const photo = getMenuPhoto(opt.menu);
        const thumb = document.createElement('img');
        thumb.src = photo.src;
        thumb.alt = photo.alt;
        thumb.loading = 'lazy';
        thumb.className =
          'h-11 w-11 shrink-0 rounded-xl border border-slate-900 object-cover bg-[#F2EDE4]';

        const statusBadge = opt.isCurrent
          ? createBadge('Saat ini', 'sky')
          : !opt.fitsBudget
            ? createBadge('Lewat alokasi', 'red')
            : opt.priceDiffFromBudget < 0
              ? createBadge(`Hemat ${formatRupiah(Math.abs(opt.priceDiffFromBudget))}`, 'amber')
              : createBadge('Pas budget', 'emerald');

        return createEl('button', {
          className:
            'ui-tactile flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl p-2.5 text-left cursor-pointer ' +
            (isSelected
              ? 'border-[1.5px] border-emerald-600 bg-emerald-50'
              : 'border border-[#E4DDD0] bg-white hover:border-[#D6CFC2] hover:bg-[#FAF8F5]'),
          attrs: { type: 'button', 'aria-pressed': String(isSelected) },
          on: {
            click: () => {
              selectedMenuId = opt.menu.id;
              renderSwapList();
            },
          },
          children: [
            createEl('div', {
              className: 'flex min-w-0 items-center gap-2.5',
              children: [
                thumb,
                createEl('div', {
                  className: 'min-w-0',
                  children: [
                    createEl('p', {
                      className: 'truncate text-sm font-bold text-slate-900',
                      text: opt.menu.name,
                    }),
                    createEl('p', {
                      className: 'mt-0.5 text-xs text-slate-600 tabular-nums',
                      text: `${formatKalori(opt.menu.kcal)} · ${Math.round(opt.menu.proteinG)} g protein`,
                    }),
                  ],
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

      replaceContent(
        listWrap,
        items.length > 0
          ? items
          : [
              createEl('p', {
                className: 'rounded-xl bg-[#FAF8F5] p-4 text-center text-xs text-slate-600',
                text: 'Tidak ada menu alternatif pada filter ini.',
              }),
            ],
      );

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
              'ui-tactile min-h-11 rounded-full px-3.5 text-xs cursor-pointer ' +
              (filter === f.key
                ? 'border-[1.5px] border-emerald-600 bg-emerald-50 font-bold text-emerald-700'
                : 'border border-[#D6CFC2] bg-white font-medium text-slate-600 hover:bg-[#FAF8F5]'),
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
      onClick: () => {
        if (currentPlan.status !== 'ok') return;
        const chosen = allMenus.find((m) => m.id === selectedMenuId);
        if (!chosen) return;
        prevTotalPriceIdr = currentPlan.totalPriceIdr;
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
        'anim-sheet-up modal-frame-outer max-h-[90dvh] w-full max-w-lg rounded-t-3xl sm:rounded-3xl',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'swap-sheet-title' },
      children: [
        createEl('div', {
          className:
            'flex shrink-0 items-start justify-between gap-3 border-b border-[#E4DDD0] bg-white px-5 py-4',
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
        createEl('div', {
          className: 'modal-scroll-body px-5 py-4',
          children: [searchField.wrapper, filterRow, listWrap],
        }),
        createEl('div', {
          className: 'shrink-0 space-y-2.5 border-t border-[#E4DDD0] bg-[#FAF8F5] px-5 py-4',
          children: [previewEl, applyBtn],
        }),
      ],
    });

    const backdrop = createEl('div', {
      className:
        'anim-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 sm:items-center sm:p-4',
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
    const weeklySpend = recentLogs.reduce((sum, l) => sum + l.priceIdr, 0);
    const uniqueDayCount = new Set(recentLogs.map((l) => l.logDate)).size;
    const weeklyAvgKcal =
      uniqueDayCount > 0
        ? Math.round(recentLogs.reduce((sum, l) => sum + l.kcal, 0) / uniqueDayCount)
        : 0;

    const siNasiLine =
      currentPlan.status === 'budget_too_low'
        ? COPY.characters.siNasi.lowBudgetWarning
        : todayLogs.length >= 3
          ? COPY.characters.siNasi.allDoneGreeting
          : COPY.characters.siNasi.greeting;

    const greetingCard = createEl('section', {
      className: 'sketch-card-emerald rounded-2xl bg-white p-4',
      children: [
        createEl('div', {
          className: 'flex items-center justify-between gap-3',
          children: [
            createEl('div', {
              className: 'min-w-0',
              children: [
                createEl('h2', {
                  className: 'text-lg font-extrabold text-slate-900 sm:text-xl',
                  text: `Hai, ${profile.displayName}!`,
                }),
                createEl('p', {
                  className: 'mt-0.5 text-xs leading-relaxed text-slate-600',
                  text: siNasiLine,
                }),
              ],
            }),
            createSiNasiIllustration(52),
          ],
        }),
        createEl('div', {
          className:
            'mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50 px-3 py-2 text-xs',
          children: [
            createEl('span', {
              className: 'font-bold text-emerald-900 tabular-nums',
              text: `${todayLogs.length}/3 piring hari ini tercatat`,
            }),
            createEl('a', {
              className:
                'inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline',
              attrs: { href: './dashboard.html' },
              children: ['Lihat dashboard', createLucideIcon(ArrowRight, { size: 13 })],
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
        { val: 8000, label: '8rb (mode kepepet)' },
        { val: 15000, label: '15rb' },
        { val: 20000, label: '20rb' },
        { val: 25000, label: '25rb' },
        { val: 30000, label: '30rb' },
      ].map((p) => {
        const active = dailyBudgetIdr === p.val;
        return createEl('button', {
          className:
            'ui-tactile min-h-11 rounded-full px-3 text-xs tabular-nums cursor-pointer ' +
            (active
              ? 'border-[1.5px] border-emerald-600 bg-emerald-50 font-bold text-emerald-800'
              : 'border border-[#D6CFC2] bg-[#FAF8F5] font-semibold text-slate-700 hover:bg-[#F2EDE4]'),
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
      className: 'mt-2 flex flex-wrap gap-1.5',
      children: (
        [
          { key: 'campur', label: 'Campur' },
          { key: 'masak_sendiri', label: 'Masak sendiri' },
          { key: 'beli_jadi', label: 'Beli jadi' },
        ] as const
      ).map((m) => {
        const active = cookingMode === m.key;
        return createEl('button', {
          className:
            'ui-tactile inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-xs cursor-pointer ' +
            (active
              ? 'border-[1.5px] border-emerald-600 bg-emerald-50 font-bold text-emerald-800'
              : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:bg-[#FAF8F5]'),
          attrs: { type: 'button', 'aria-pressed': String(active) },
          children: [active ? createLucideIcon(Check, { size: 14 }) : null, m.label],
          on: {
            click: () => {
              cookingMode = m.key;
              if (cookingMode === 'masak_sendiri' && kostPrefs.equipment === 'tanpa_masak') {
                kostPrefs = saveKostPreferences(
                  { ...kostPrefs, equipment: 'semua_alat' },
                  profile.id,
                );
              }
              recomputePlan();
            },
          },
        });
      }),
    });

    const hasActiveFilter =
      kostPrefs.equipment !== 'semua_alat' || kostPrefs.restrictions.length > 0;
    const activeFilterCount =
      (cookingMode !== 'campur' ? 1 : 0) +
      (kostPrefs.equipment !== 'semua_alat' ? 1 : 0) +
      kostPrefs.restrictions.length;

    const equipmentChips = createEl('div', {
      className: 'mt-1.5 flex flex-wrap gap-1.5',
      children: KOST_EQUIPMENT_OPTIONS.map((opt) => {
        const active = kostPrefs.equipment === opt.key;
        return createEl('button', {
          className:
            'ui-tactile inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-[11px] cursor-pointer ' +
            (active
              ? 'border-[1.5px] border-sky-600 bg-sky-50 font-bold text-sky-900'
              : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:bg-[#FAF8F5]'),
          attrs: { type: 'button', 'aria-pressed': String(active), title: opt.hint },
          children: [active ? createLucideIcon(Check, { size: 12 }) : null, opt.label],
          on: {
            click: () => {
              if (opt.key === 'tanpa_masak' && cookingMode === 'masak_sendiri') {
                cookingMode = 'beli_jadi';
              }
              kostPrefs = saveKostPreferences({ ...kostPrefs, equipment: opt.key }, profile.id);
              recomputePlan(true);
            },
          },
        });
      }),
    });

    const restrictionChips = createEl('div', {
      className: 'mt-1.5 flex flex-wrap gap-1.5',
      children: DIETARY_RESTRICTION_OPTIONS.map((opt) => {
        const active = kostPrefs.restrictions.includes(opt.key);
        return createEl('button', {
          className:
            'ui-tactile inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-[11px] cursor-pointer ' +
            (active
              ? 'border-[1.5px] border-amber-600 bg-amber-50 font-bold text-amber-900'
              : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:bg-[#FAF8F5]'),
          attrs: { type: 'button', 'aria-pressed': String(active) },
          children: [active ? createLucideIcon(Check, { size: 12 }) : null, opt.label],
          on: {
            click: () => {
              const nextRestrictions = active
                ? kostPrefs.restrictions.filter((r) => r !== opt.key)
                : [...kostPrefs.restrictions, opt.key];
              kostPrefs = saveKostPreferences(
                { ...kostPrefs, restrictions: nextRestrictions },
                profile.id,
              );
              recomputePlan(true);
            },
          },
        });
      }),
    });

    const mobileFilterToggleBtn = createEl('button', {
      className:
        'ui-tactile flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-[#D6CFC2] bg-[#FAF8F5] px-3.5 text-xs font-bold text-slate-800 hover:bg-[#F2EDE4] cursor-pointer lg:hidden',
      attrs: {
        type: 'button',
        'aria-expanded': String(mobileFiltersOpen),
        'aria-controls': 'beranda-filter-drawer',
      },
      children: [
        createEl('span', {
          className: 'inline-flex items-center gap-2',
          children: [
            createLucideIcon(SlidersHorizontal, { size: 15, className: 'text-emerald-700' }),
            'Filter Alat Kost & Gaya Makan',
            activeFilterCount > 0
              ? createEl('span', {
                  className:
                    'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-700 px-1.5 text-[10px] font-extrabold text-white tabular-nums',
                  text: String(activeFilterCount),
                })
              : null,
          ],
        }),
        createLucideIcon(ChevronDown, {
          size: 16,
          className:
            'text-slate-600 transition-transform duration-150 ' +
            (mobileFiltersOpen ? 'rotate-180' : ''),
        }),
      ],
      on: {
        click: () => {
          mobileFiltersOpen = !mobileFiltersOpen;
          renderContent();
        },
      },
    });

    const collapsibleFilters = createEl('div', {
      id: 'beranda-filter-drawer',
      className:
        (mobileFiltersOpen ? 'block' : 'hidden') +
        ' space-y-3 border-t border-dashed border-[#D6CFC2] pt-3 lg:block',
      children: [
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
          id: 'tour-kost-filters',
          className: 'space-y-2.5 border-t border-dashed border-[#E4DDD0] pt-3',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between gap-2',
              children: [
                createEl('p', {
                  className: 'text-xs font-bold text-slate-700',
                  text: 'Alat masak di kost',
                }),
                hasActiveFilter
                  ? createEl('button', {
                      className:
                        'text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer',
                      attrs: { type: 'button' },
                      text: 'Reset filter',
                      on: {
                        click: () => {
                          kostPrefs = saveKostPreferences(
                            { equipment: 'semua_alat', restrictions: [] },
                            profile.id,
                          );
                          recomputePlan(true);
                        },
                      },
                    })
                  : null,
              ],
            }),
            equipmentChips,
            createEl('div', {
              children: [
                createEl('p', {
                  className: 'text-xs font-bold text-slate-700',
                  text: 'Pantangan makan',
                }),
                restrictionChips,
              ],
            }),
          ],
        }),
      ],
    });

    const controlForm = createEl('form', {
      className: 'space-y-3',
      attrs: { novalidate: '' },
      on: {
        submit: (e) => {
          e.preventDefault();
          const val = Number(budgetInput.input.value);
          if (!Number.isFinite(val) || val < 0) {
            budgetInput.setError('Masukkan nominal budget yang valid.');
            triggerErrorShake(controlForm);
            return;
          }
          const changedBudget = val !== dailyBudgetIdr;
          dailyBudgetIdr = val;
          if (changedBudget) {
            recomputePlan(true);
          } else {
            shufflePlan();
          }
        },
      },
      children: [
        budgetInput.wrapper,
        presetChips,
        mobileFilterToggleBtn,
        collapsibleFilters,
        createEl('div', {
          className:
            'flex items-center justify-between text-xs font-medium text-slate-600 tabular-nums',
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
    });

    const controlCard = createEl('section', {
      id: 'tour-budget-control',
      className: 'warm-card rounded-2xl p-4',
      children: [controlForm],
    });

    // Widget Pelacak Air Minum Harian (8 gelas / 2L) yang taktil & memuaskan
    const waterPct = Math.min(100, Math.round((waterCups / DAILY_WATER_TARGET) * 100));
    const hydrationCard = createEl('section', {
      id: 'tour-hydration',
      className: 'warm-card rounded-2xl p-4',
      children: [
        createEl('div', {
          className: 'flex items-center justify-between gap-2',
          children: [
            createEl('div', {
              className: 'flex items-center gap-2',
              children: [
                createEl('span', {
                  className:
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700',
                  children: [createLucideIcon(Droplets, { size: 16 })],
                }),
                createEl('div', {
                  children: [
                    createEl('p', {
                      className: 'text-xs font-extrabold text-slate-900',
                      text: 'Minum air hari ini',
                    }),
                    createEl('p', {
                      className: 'text-[11px] text-slate-500 tabular-nums',
                      text:
                        waterCups >= DAILY_WATER_TARGET
                          ? 'Target 8 gelas tercapai!'
                          : `${waterCups}/${DAILY_WATER_TARGET} gelas (${waterCups * 250} ml)`,
                    }),
                  ],
                }),
              ],
            }),
            createEl('div', {
              className: 'flex items-center gap-1.5',
              children: [
                createEl('button', {
                  className:
                    'ui-tactile inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6CFC2] bg-[#FAF8F5] text-slate-700 hover:bg-[#F2EDE4] cursor-pointer',
                  attrs: { type: 'button', 'aria-label': 'Kurangi 1 gelas air' },
                  children: [createLucideIcon(Minus, { size: 14 })],
                  on: {
                    click: () => {
                      waterCups = setWaterCups(waterCups - 1, todayStr);
                      renderContent();
                    },
                  },
                }),
                createEl('button', {
                  className:
                    'ui-tactile inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-sky-600 px-2.5 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer',
                  attrs: { type: 'button', 'aria-label': 'Tambah 1 gelas air' },
                  children: [createLucideIcon(Plus, { size: 13 }), '1 gelas'],
                  on: {
                    click: () => {
                      const prev = waterCups;
                      waterCups = setWaterCups(waterCups + 1, todayStr);
                      renderContent();
                      if (prev < DAILY_WATER_TARGET && waterCups >= DAILY_WATER_TARGET) {
                        showToast({ message: 'Mantap! Target 8 gelas air hari ini beres!' });
                      }
                    },
                  },
                }),
              ],
            }),
          ],
        }),
        createEl('div', {
          className: 'mt-3 grid grid-cols-8 gap-1.5',
          children: Array.from({ length: DAILY_WATER_TARGET }, (_, idx) => {
            const filled = idx < waterCups;
            return createEl('button', {
              className:
                'ui-tactile h-2.5 rounded-full transition-colors cursor-pointer ' +
                (filled ? 'bg-sky-600' : 'bg-[#E4DDD0] hover:bg-sky-200'),
              attrs: {
                type: 'button',
                'aria-label': `Set air minum ${idx + 1} gelas`,
                title: `${idx + 1} gelas`,
              },
              on: {
                click: () => {
                  waterCups = setWaterCups(idx + 1 === waterCups ? idx : idx + 1, todayStr);
                  renderContent();
                },
              },
            });
          }),
        }),
        createEl('p', {
          className: 'mt-1.5 text-right text-[10px] font-semibold text-sky-700 tabular-nums',
          text: `${waterPct}% dari target harian`,
        }),
      ],
    });

    // Ringkasan mingguan (7 hari)
    const weeklyMiniCards = createEl('div', {
      className: 'grid grid-cols-2 gap-3',
      children: [
        createEl('div', {
          className: 'warm-card rounded-2xl p-3.5',
          children: [
            createEl('div', {
              className:
                'flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500',
              children: [
                createLucideIcon(Wallet, { size: 13, className: 'text-emerald-700' }),
                'Belanja 7 hari',
              ],
            }),
            createEl('p', {
              className: 'mt-1.5 text-lg font-extrabold text-slate-900 tabular-nums',
              text: formatRupiah(weeklySpend),
            }),
            createEl('p', {
              className: 'mt-0.5 text-[11px] text-slate-500 tabular-nums',
              text: `${recentLogs.length} piring tercatat`,
            }),
          ],
        }),
        createEl('div', {
          className: 'warm-card rounded-2xl p-3.5',
          children: [
            createEl('div', {
              className:
                'flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500',
              children: [
                createLucideIcon(Flame, { size: 13, className: 'text-amber-600' }),
                'Rata-rata/hari',
              ],
            }),
            createEl('p', {
              className: 'mt-1.5 text-lg font-extrabold text-slate-900 tabular-nums',
              text: formatKalori(weeklyAvgKcal),
            }),
            createEl('p', {
              className: 'mt-0.5 text-[11px] text-slate-500 tabular-nums',
              text: `Target ${formatKalori(nutrition.targetCalories)}`,
            }),
          ],
        }),
      ],
    });

    let planSection: HTMLElement;

    if (currentPlan.status === 'ok') {
      const { slots, totalPriceIdr, remainingBudgetIdr, totalKcal, totalProteinG } = currentPlan;
      const kcalRatio = Math.min(100, Math.round((totalKcal / nutrition.targetCalories) * 100));

      const totalPriceEl = createEl('p', {
        className: 'mt-0.5 text-3xl font-extrabold text-slate-900 tabular-nums',
        text: formatRupiah(prevTotalPriceIdr > 0 ? prevTotalPriceIdr : totalPriceIdr),
      });

      const summaryCard = createEl('section', {
        id: 'paket',
        className: 'receipt-ticket overflow-hidden rounded-2xl bg-white',
        children: [
          createEl('div', {
            className:
              'flex flex-wrap items-center justify-between gap-2 bg-slate-900 px-5 py-2.5 text-white',
            children: [
              createEl('span', {
                className: 'text-[11px] font-extrabold uppercase tracking-[0.1em] text-emerald-300',
                text: `STRUK PAKET 3× MAKAN · ${activeCity.name.toUpperCase()}`,
              }),
              createEl('span', {
                className: 'text-[11px] font-bold text-amber-400 tabular-nums',
                text: `Sisa ${formatRupiah(remainingBudgetIdr)}`,
              }),
            ],
          }),
          createEl('div', {
            className: 'p-5',
            children: [
              createEl('div', {
                className: 'flex flex-wrap items-start justify-between gap-3',
                children: [
                  createEl('div', {
                    children: [
                      createEl('p', {
                        className:
                          'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700',
                        text: 'TOTAL ESTIMASI HARI INI',
                      }),
                      totalPriceEl,
                      createEl('p', {
                        className: 'text-xs font-medium text-slate-600 tabular-nums',
                        text: `dari budget ${formatRupiah(dailyBudgetIdr)} · ${formatAngka(totalProteinG, 0)} g protein`,
                      }),
                    ],
                  }),
                  createEl('div', {
                    className: 'flex flex-wrap items-center gap-2',
                    children: [
                      createButton({
                        label: 'Daftar Belanja',
                        variant: 'primary',
                        icon: ShoppingCart,
                        onClick: openShoppingListModal,
                      }),
                      createButton({
                        label: 'Racik ulang',
                        variant: 'secondary',
                        icon: RefreshCw,
                        onClick: shufflePlan,
                      }),
                    ],
                  }),
                ],
              }),
              createEl('div', { className: 'dashed-receipt-rule my-4' }),
              createEl('div', {
                className: 'space-y-1.5',
                children: [
                  createEl('div', {
                    className:
                      'flex justify-between text-xs font-semibold text-slate-700 tabular-nums',
                    children: [
                      createEl('span', { text: 'Kalori paket harian' }),
                      createEl('span', {
                        text: `${formatKalori(totalKcal)} / ${formatKalori(nutrition.targetCalories)} (${kcalRatio}%)`,
                      }),
                    ],
                  }),
                  createEl('div', {
                    className:
                      'h-2.5 w-full overflow-hidden rounded-full border border-[#E4DDD0] bg-[#F2EDE4]',
                    children: [
                      createEl('div', {
                        className:
                          'h-full rounded-full bg-emerald-600 transition-[width] duration-300 ease-out',
                        attrs: { style: `width: ${kcalRatio}%` },
                      }),
                    ],
                  }),
                  createEl('div', {
                    className:
                      'mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 tabular-nums',
                    children: [
                      createEl('span', {
                        text: `Pagi ${formatRupiah(slots.sarapan.effectivePriceIdr)} · Siang ${formatRupiah(slots.siang.effectivePriceIdr)} · Malam ${formatRupiah(slots.malam.effectivePriceIdr)}`,
                      }),
                      createEl('span', {
                        className: 'font-bold text-emerald-800',
                        text: `Total protein: ${formatAngka(totalProteinG, 0)} g`,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          createEl('div', { className: 'receipt-perforation -mb-px' }),
        ],
      });

      animateNumber(
        totalPriceEl,
        prevTotalPriceIdr > 0 ? prevTotalPriceIdr : totalPriceIdr,
        totalPriceIdr,
        (v) => formatRupiah(Math.round(v)),
      );
      prevTotalPriceIdr = totalPriceIdr;

      const cards = (['sarapan', 'siang', 'malam'] as const).map((slotKey, cardIdx) => {
        const slotData = slots[slotKey];
        const existingLog = todayLogs.find((l) => l.mealType === slotKey);
        const cardEl = createMealCard({
          slotData,
          isEaten: Boolean(existingLog),
          justChecked: justCheckedSlot === slotKey,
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
              justCheckedSlot = item.slot;
              renderContent();
              showToast({
                message: `${COPY.mealSlotLabels[item.slot]} tercatat · ${formatRupiah(item.effectivePriceIdr)}`,
                actionLabel: COPY.actions.undo,
                onAction: async () => {
                  await deleteMyMealLog(createdLog.id);
                  recentLogs = recentLogs.filter((l) => l.id !== createdLog.id);
                  justCheckedSlot = null;
                  renderContent();
                },
              });
            } else if (existingLog) {
              await deleteMyMealLog(existingLog.id);
              recentLogs = recentLogs.filter((l) => l.id !== existingLog.id);
              justCheckedSlot = null;
              renderContent();
              showToast({ message: `Catatan ${COPY.mealSlotLabels[item.slot]} dibatalkan.` });
            }
          },
        });
        if (cardIdx === 0) cardEl.id = 'tour-first-meal';
        return cardEl;
      });

      const piringku = calculateIsiPiringkuScore({
        menus: [slots.sarapan.menu, slots.siang.menu, slots.malam.menu],
        weightKg: profile.weightKg,
      });
      const piringkuCard = createIsiPiringku3DPlateWidget(piringku, totalProteinG);
      piringkuCard.id = 'isi-piringku-card';

      planSection = createEl('div', {
        className: 'space-y-4',
        children: [summaryCard, piringkuCard, ...cards],
      });
    } else if (currentPlan.status === 'budget_too_low') {
      const minBudget = currentPlan.minimumDailyBudgetIdr;
      const kekurangan = currentPlan.kekurangan;

      const cheapestIngredients = [...foodPrices]
        .sort((a, b) => a.portionPriceIdr - b.portionPriceIdr)
        .slice(0, 6);

      planSection = createEl('section', {
        id: 'paket',
        className: 'space-y-4',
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
                    text: `Budget kurang ${formatRupiah(kekurangan)} untuk 3× makan penuh`,
                  }),
                ],
              }),
              createEl('p', {
                className: 'mt-1.5 text-xs leading-relaxed text-slate-700',
                text: `${formatRupiah(dailyBudgetIdr)} belum cukup memenuhi ketiga slot di ${activeCity.name}. Minimum realistis 3× makan bergizi saat ini sekitar ${formatRupiah(minBudget)}/hari.`,
              }),
            ],
          }),
          createEl('div', {
            className: 'warm-card grid gap-3 rounded-2xl p-4 sm:grid-cols-2',
            children: [
              createEl('div', {
                className:
                  'flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3',
                children: [
                  createMiKritingIllustration(48),
                  createEl('div', {
                    children: [
                      createEl('p', {
                        className: 'text-xs font-bold text-amber-900',
                        text: COPY.characters.miKriting.name,
                      }),
                      createEl('p', {
                        className: 'text-xs leading-snug text-slate-800',
                        text: `“${COPY.characters.miKriting.temptation}”`,
                      }),
                    ],
                  }),
                ],
              }),
              createEl('div', {
                className:
                  'flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3',
                children: [
                  createSiNasiIllustration(48),
                  createEl('div', {
                    children: [
                      createEl('p', {
                        className: 'text-xs font-bold text-emerald-900',
                        text: COPY.characters.siNasi.name,
                      }),
                      createEl('p', {
                        className: 'text-xs leading-snug text-slate-800',
                        text: '“Eits, tahan dulu! Naikkan sedikit atau aktifkan mode Masak Sendiri pakai bahan hemat di bawah.”',
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          cheapestIngredients.length > 0
            ? createEl('div', {
                className: 'warm-card rounded-2xl p-4',
                children: [
                  createEl('div', {
                    className: 'flex flex-wrap items-center justify-between gap-2',
                    children: [
                      createEl('h3', {
                        className: 'text-sm font-bold text-slate-900',
                        text: 'Bahan paling ekonomis hari ini — Patokan Pasar Indramayu',
                      }),
                      createEl('a', {
                        className: 'text-xs font-bold text-emerald-700 hover:underline',
                        attrs: { href: './lokasi.html#harga-pangan' },
                        text: `Lihat ${foodPrices.length} bahan`,
                      }),
                    ],
                  }),
                  // Tampilan mobile (< sm): kartu bahan ekonomis tanpa horizontal scroll
                  createEl('div', {
                    className: 'mt-3 grid grid-cols-1 gap-2 sm:hidden',
                    children: cheapestIngredients.map((item) =>
                      createEl('div', {
                        className:
                          'flex items-center justify-between gap-3 rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] px-3 py-2.5',
                        children: [
                          createEl('div', {
                            className: 'min-w-0',
                            children: [
                              createEl('p', {
                                className: 'truncate text-xs font-bold text-slate-900',
                                text: item.commodity,
                              }),
                              createEl('p', {
                                className: 'text-[11px] text-slate-600',
                                text: item.portionAmount,
                              }),
                            ],
                          }),
                          createEl('div', {
                            className: 'shrink-0 text-right tabular-nums',
                            children: [
                              createEl('p', {
                                className: 'text-xs font-extrabold text-emerald-700',
                                text: `${formatRupiah(item.portionPriceIdr)}/porsi`,
                              }),
                              createEl('p', {
                                className: 'text-[10px] font-medium text-slate-500',
                                text: `${formatRupiah(item.priceIdr)}/${item.unit}`,
                              }),
                            ],
                          }),
                        ],
                      }),
                    ),
                  }),
                  // Tampilan tablet/desktop (>= sm): tabel editorial rapi
                  createEl('div', {
                    className: 'mt-3 hidden sm:block',
                    children: [
                      createEl('table', {
                        className: 'w-full text-left text-xs',
                        children: [
                          createEl('thead', {
                            className:
                              'border-b border-[#E4DDD0] text-[11px] font-bold uppercase text-slate-500',
                            children: [
                              createEl('tr', {
                                children: [
                                  createEl('th', { className: 'py-2 pr-3', text: 'Bahan' }),
                                  createEl('th', { className: 'py-2 pr-3', text: 'Takaran porsi' }),
                                  createEl('th', {
                                    className: 'py-2 pr-3 text-right',
                                    text: 'Per porsi',
                                  }),
                                  createEl('th', {
                                    className: 'py-2 text-right',
                                    text: 'Harga pasar',
                                  }),
                                ],
                              }),
                            ],
                          }),
                          createEl('tbody', {
                            className: 'divide-y divide-[#E4DDD0]',
                            children: cheapestIngredients.map((item) =>
                              createEl('tr', {
                                children: [
                                  createEl('td', {
                                    className: 'py-2 pr-3 font-semibold text-slate-900',
                                    text: item.commodity,
                                  }),
                                  createEl('td', {
                                    className: 'py-2 pr-3 text-slate-600',
                                    text: item.portionAmount,
                                  }),
                                  createEl('td', {
                                    className:
                                      'py-2 pr-3 text-right font-bold text-emerald-700 tabular-nums',
                                    text: formatRupiah(item.portionPriceIdr),
                                  }),
                                  createEl('td', {
                                    className: 'py-2 text-right text-slate-600 tabular-nums',
                                    text: `${formatRupiah(item.priceIdr)}/${item.unit}`,
                                  }),
                                ],
                              }),
                            ),
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              })
            : null,
          createEl('div', {
            className: 'warm-card space-y-2.5 rounded-2xl p-4',
            children: [
              createEl('h3', {
                className: 'text-sm font-bold text-slate-900',
                text: 'Pilih solusi cepat',
              }),
              createEl('div', {
                className: 'grid gap-2.5 sm:grid-cols-2',
                children: [
                  createButton({
                    label: `Naikkan ke ${formatRupiah(minBudget)}/hari`,
                    variant: 'primary',
                    fullWidth: true,
                    onClick: () => {
                      dailyBudgetIdr = minBudget;
                      budgetInput.input.value = String(minBudget);
                      recomputePlan(true);
                    },
                  }),
                  createButton({
                    label: 'Mode Masak Sendiri hemat',
                    variant: 'secondary',
                    icon: Utensils,
                    fullWidth: true,
                    onClick: () => {
                      cookingMode = 'masak_sendiri';
                      dailyBudgetIdr = Math.max(dailyBudgetIdr, minBudget);
                      budgetInput.input.value = String(dailyBudgetIdr);
                      recomputePlan(true);
                    },
                  }),
                ],
              }),
              createEl('a', {
                className:
                  'ui-tactile flex min-h-11 items-center justify-center rounded-xl border border-[#D6CFC2] bg-[#FAF8F5] text-xs font-bold text-slate-700 hover:bg-[#F2EDE4]',
                attrs: { href: './profil-gizi.html' },
                text: 'Sesuaikan budget bulanan di Profil',
              }),
            ],
          }),
        ],
      });
    } else {
      planSection = createEmptyState({
        title: 'Belum ada menu yang cocok dengan kombinasi filter',
        description:
          'Filter alat masak atau pantangan saat ini menyaring semua menu pada salah satu slot makan. Coba longgarkan filter.',
        actionLabel: 'Reset semua filter',
        onAction: () => {
          cookingMode = 'campur';
          kostPrefs = saveKostPreferences(
            { equipment: 'semua_alat', restrictions: [] },
            profile.id,
          );
          recomputePlan(true);
        },
      });
    }

    const cacheNoticeEl = menusRes.fromCache
      ? createEl('p', {
          className:
            'rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900',
          text: COPY.states.cacheNotice,
        })
      : null;

    // Mobile: Budget & Quick Action (1) -> 3 Meal Plates (2) -> Hydration & 7-Day Stats (3)
    // Desktop: Left 4-col Command Column (Control + Hydration/Stats) | Right 8-col Plates Column
    const controlStack = createEl('div', {
      className: 'order-1 space-y-4 lg:col-span-4 lg:col-start-1 lg:row-start-1',
      children: [greetingCard, controlCard],
    });

    const rightColumn = createEl('div', {
      className: 'order-2 lg:col-span-8 lg:col-start-5 lg:row-start-1 lg:row-span-2',
      children: [planSection],
    });

    const statsStack = createEl('div', {
      className:
        'order-3 space-y-4 lg:col-span-4 lg:col-start-1 lg:row-start-2 lg:sticky lg:top-20',
      children: [hydrationCard, weeklyMiniCards],
    });

    const grid = createEl('div', {
      className: 'grid items-start gap-5 lg:grid-cols-12 lg:grid-rows-[auto_1fr]',
      children: [controlStack, rightColumn, statsStack],
    });

    replaceContent(workspaceContainer, [cacheNoticeEl, grid]);
  }

  function launchBerandaTour(force = false): void {
    startGuidedTour({
      storageKey: 'ngekossehat:tour:beranda:v1',
      force,
      steps: [
        {
          selector: '#tour-budget-control',
          title: 'Atur budget & gaya makanmu',
          description:
            'Ketik nominal jatah harian atau pilih chip cepat (termasuk 8rb mode kepepet). Lalu pilih tim Campur, Masak Sendiri, atau Beli Jadi.',
          tip: 'Klik "Racik Paket Makan" lagi kalau ingin melihat kombinasi variasi menu lainnya.',
        },
        {
          selector: '#paket',
          title: 'Daftar Belanja & Racik Ulang otomatis',
          description:
            'Total biaya 3× makan, sisa budget, dan persentase kalori langsung terhitung. Klik "Daftar Belanja" untuk rekap bahan ke pasar atau salin ke WhatsApp.',
          tip: 'Tombol "Racik ulang" langsung memutar kombinasi 3 menu baru yang tetap muat di budgetmu.',
        },
        {
          selector: '#tour-first-meal',
          title: 'Foto, Resep + Timer, & Tandai Dimakan',
          description:
            'Klik foto atau "Lihat resep" untuk checklist bahan dan timer masak cepat. Setelah makan, tekan "Tandai dimakan" agar otomatis masuk ke Dashboard & Rapor 90 Piring.',
        },
        {
          selector: '#tour-hydration',
          title: 'Jangan lupa minum air putih!',
          description:
            'Klik "+1 gelas" atau ketuk indikator gelas untuk mencatat asupan air harianmu (target 8 gelas / 2 liter).',
        },
      ],
    });
  }

  renderContent();
  replaceContent(root, [
    createAppShell({
      activeTab: 'beranda',
      title: 'Racik Paket Harian',
      subtitle: `${activeCity.name} (indeks harga ×${activeCity.priceIndex}) · Target ${formatKalori(nutrition.targetCalories)}`,
      headerAction: createEl('div', {
        className: 'flex items-center gap-2',
        children: [
          createEl('button', {
            className:
              'ui-tactile inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#D6CFC2] bg-white px-3 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer',
            attrs: { type: 'button', title: 'Buka panduan interaktif Si Nasi' },
            children: [
              createLucideIcon(HelpCircle, { size: 15, className: 'text-emerald-700' }),
              'Panduan',
            ],
            on: {
              click: () => launchBerandaTour(true),
            },
          }),
          createEl('a', {
            className:
              'ui-tactile hidden min-h-11 items-center gap-1.5 rounded-xl border border-[#D6CFC2] bg-white px-3.5 text-xs font-bold text-slate-800 hover:bg-[#F2EDE4] sm:inline-flex',
            attrs: { href: './lokasi.html#harga-pangan' },
            children: [
              createLucideIcon(MapPin, { size: 15, className: 'text-emerald-700' }),
              'Harga Pangan',
            ],
          }),
        ],
      }),
      content: workspaceContainer,
    }),
    modalMount,
  ]);

  // Luncurkan Guiding Host "Si Nasi" otomatis hanya sekali untuk pengguna baru
  window.setTimeout(() => launchBerandaTour(false), 320);
}

void initPage();
