import '../styles/main.css';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
  type Plugin,
} from 'chart.js';
import { ArrowRight, Award, Check, Circle, Download, Flame, Plus, Trash2, Wallet, X } from 'lucide';
import { getCurrentUser, signInAsDemoJudge } from '../api/auth';
import { deleteMyMealLog, fetchMyMealLogs, upsertMyMealLog } from '../api/logs';
import { fetchCities, fetchMenusByCity } from '../api/menus';
import { fetchMyProfile } from '../api/profile';
import {
  createAppShell,
  createBadge,
  createButton,
  createEmptyState,
  createInputField,
  createLulusTanggalTuaStamp,
  createSiNasiIllustration,
  createSkeletonList,
  showConfirmDialog,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { navigateTo } from '../lib/storage';
import { formatKalori, formatRupiah, toLocalISODate } from '../lib/format';
import { animateNumber, triggerErrorShake } from '../lib/motion';
import { calculateDailyBudget, calculateNutritionProfile } from '../services';
import type { MealLog, MealType, MenuItem, PlanSlotType } from '../types/domain';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const root = document.getElementById('app');

function shiftDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return toLocalISODate(d);
}

function shortDayLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric' }).format(dt);
}

/**
 * Plugin Chart.js kustom untuk garis Target horizontal putus-putus (sesuai Figma Dashboard 1440).
 */
function createTargetLinePlugin(targetValue: number, labelText: string): Plugin<'bar'> {
  return {
    id: 'targetDashedLine',
    afterDatasetsDraw(chart) {
      const {
        ctx,
        chartArea,
        scales: { y },
      } = chart;
      if (!chartArea || !y || !Number.isFinite(targetValue) || targetValue <= 0) return;

      const yPos = y.getPixelForValue(targetValue);
      if (yPos < chartArea.top - 4 || yPos > chartArea.bottom + 4) return;

      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.moveTo(chartArea.left, yPos);
      ctx.lineTo(chartArea.right, yPos);
      ctx.stroke();
      ctx.setLineDash([]);

      const fontSize = 11;
      ctx.font = `700 ${fontSize}px "Plus Jakarta Sans Variable", sans-serif`;
      const textWidth = ctx.measureText(labelText).width;
      const boxW = textWidth + 12;
      const boxH = 20;
      const boxX = chartArea.right - boxW;
      const boxY = Math.max(chartArea.top, yPos - boxH - 4);

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 6);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, boxX + 6, boxY + boxH / 2);
      ctx.restore();
    },
  };
}

function downloadRaporPng(stats: {
  displayName: string;
  platesCount: number;
  monthlySavedIdr: number;
  avgKcal: number;
  instantCount: number;
}): void {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 960;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.fillStyle = '#34D399';
  ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('RAPOR 90 PIRING · NGEKOSSEHAT', 56, 86);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${stats.displayName}, bulan ini kamu...`, 56, 146);

  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 96px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(String(stats.platesCount), 56, 268);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('dari 90 piring tercatat', 210, 255);

  const cards = [
    { label: 'Sisa budget bulan ini', val: formatRupiah(stats.monthlySavedIdr) },
    { label: 'Rata-rata kalori/hari', val: formatKalori(stats.avgKcal) },
    { label: 'Mi instan 7 hari', val: `${stats.instantCount}/2 batas sehat` },
    { label: 'Status tanggal tua', val: 'LULUS TANGGAL TUA' },
  ];

  cards.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 56 + col * 316;
    const y = 330 + row * 170;

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x, y, 292, 140);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 292, 140);

    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(c.label, x + 22, y + 48);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(c.val, x + 22, y + 100);
  });

  ctx.fillStyle = '#A7F3D0';
  ctx.font = 'italic 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('“Kenyang itu direncanakan, bukan pasrah tanggal tua.”', 56, 760);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('#NgekosSehat · Lulus Tanggal Tua', 56, 880);

  const link = document.createElement('a');
  link.download = 'rapor-90-piring-ngekossehat.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

async function initPage(): Promise<void> {
  if (!root) return;

  replaceContent(root, [
    createAppShell({
      activeTab: 'budget',
      title: 'Dashboard Budget & Gizi',
      subtitle: 'Pantau sisa uang makan, tren kalori 7 hari, dan jurnal 90 piring',
      content: createSkeletonList(3, 'Memuat dashboard jurnal makan'),
    }),
  ]);

  const userRes = await getCurrentUser();
  if (!userRes.data) {
    await signInAsDemoJudge();
  }

  const todayStr = toLocalISODate();
  const thirtyDaysAgoStr = shiftDate(-29);
  const sevenDaysAgoStr = shiftDate(-6);

  const [profileRes, citiesRes, logsRes] = await Promise.all([
    fetchMyProfile(),
    fetchCities(),
    fetchMyMealLogs(thirtyDaysAgoStr, todayStr),
  ]);

  const profile = profileRes.data;
  if (!profile) {
    replaceContent(root, [
      createAppShell({
        activeTab: 'budget',
        title: 'Dashboard Budget & Gizi',
        content: createEmptyState({
          title: 'Profil gizi belum lengkap',
          description:
            'Lengkapi profil gizi terlebih dahulu untuk memantau target kalori dan budget.',
          actionLabel: 'Isi Profil Gizi',
          onAction: () => {
            navigateTo('./profil-gizi.html');
          },
        }),
      }),
    ]);
    return;
  }

  const activeCityId =
    profile.cityId || citiesRes.data?.find((c) => c.name === 'Indramayu')?.id || '';
  const menusRes = await fetchMenusByCity(activeCityId);
  const menuMap = new Map<string, MenuItem>();
  for (const menu of menusRes.data ?? []) {
    menuMap.set(menu.id, menu);
  }

  const nutrition = calculateNutritionProfile({
    sex: profile.sex,
    weightKg: profile.weightKg,
    heightCm: profile.heightCm,
    age: profile.age,
    activityLevel: profile.activityLevel,
    goal: profile.goal,
  });
  const dailyBudgetIdr = calculateDailyBudget(profile.monthlyBudgetIdr);

  let logs: MealLog[] = logsRes.data ?? [];
  let chartMetric: 'kcal' | 'price' = 'kcal';
  let chartInstance: Chart | null = null;
  let animatedOnce = false;
  const modalMount = createEl('div');
  const contentWrap = createEl('div', { className: 'space-y-5' });

  function openRaporModal(stats: {
    platesCount: number;
    monthlySavedIdr: number;
    avgKcal: number;
    instantCount: number;
  }): void {
    const closeBtn = createEl('button', {
      className:
        'ui-tactile inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-slate-800 text-white hover:bg-slate-700 cursor-pointer',
      attrs: { type: 'button', 'aria-label': COPY.actions.close },
      children: [createLucideIcon(X, { size: 18 })],
      on: {
        click: () => {
          replaceContent(modalMount, []);
        },
      },
    });

    const card = createEl('div', {
      className:
        'anim-sheet-up relative w-full max-w-md rounded-3xl border-[1.5px] border-emerald-500 bg-slate-900 p-6 text-white shadow-2xl',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rapor-modal-title' },
      children: [
        createEl('div', {
          className: 'flex items-center justify-between gap-2',
          children: [
            createEl('p', {
              className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-400',
              text: 'RAPOR 90 PIRING · REKAP 30 HARI',
            }),
            closeBtn,
          ],
        }),
        createEl('h2', {
          id: 'rapor-modal-title',
          className: 'mt-2 font-hand text-3xl text-white',
          text: `${profile?.displayName ?? 'Raka'}, bulan ini kamu...`,
        }),
        createEl('div', {
          className: 'mt-2 flex items-baseline gap-2.5',
          children: [
            createEl('span', {
              className: 'text-5xl font-extrabold text-amber-400 tabular-nums',
              text: String(stats.platesCount),
            }),
            createEl('span', {
              className: 'text-sm font-semibold text-slate-300',
              text: 'dari 90 piring tercatat',
            }),
          ],
        }),
        createEl('div', {
          className: 'mt-4 grid grid-cols-2 gap-3',
          children: [
            { label: 'Sisa budget bulan ini', val: formatRupiah(stats.monthlySavedIdr) },
            { label: 'Rata-rata kalori/hari', val: formatKalori(stats.avgKcal) },
            { label: 'Mi instan 7 hari', val: `${stats.instantCount}/2 batas sehat` },
            { label: 'Konsistensi', val: stats.platesCount >= 15 ? 'On track' : 'Baru mulai' },
          ].map((box) =>
            createEl('div', {
              className: 'rounded-2xl border border-slate-700 bg-slate-800/80 p-3',
              children: [
                createEl('p', { className: 'text-[11px] text-slate-400', text: box.label }),
                createEl('p', {
                  className: 'mt-1 text-base font-extrabold text-white tabular-nums',
                  text: box.val,
                }),
              ],
            }),
          ),
        }),
        createEl('div', {
          className: 'mt-4 flex items-center justify-between gap-2 rounded-2xl bg-slate-800 p-3',
          children: [
            createLulusTanggalTuaStamp(68),
            createSiNasiIllustration(62),
            createEl('p', {
              className: 'max-w-[170px] text-xs text-slate-200',
              text: 'Bulan depan kita jaga ritme gizi & dompet tetap seimbang lagi ya!',
            }),
          ],
        }),
        createButton({
          label: 'Simpan sebagai gambar (PNG)',
          variant: 'accent',
          icon: Download,
          fullWidth: true,
          className: 'mt-4',
          onClick: () => {
            downloadRaporPng({
              displayName: profile?.displayName ?? 'Raka',
              ...stats,
            });
            showToast({ message: 'Rapor 90 Piring diunduh sebagai gambar PNG!' });
          },
        }),
      ],
    });

    const backdrop = createEl('div', {
      className:
        'anim-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4',
      on: {
        click: (e) => {
          if (e.target === backdrop) replaceContent(modalMount, []);
        },
        keydown: (e) => {
          if ((e as KeyboardEvent).key === 'Escape') replaceContent(modalMount, []);
        },
      },
      children: [card],
    });

    replaceContent(modalMount, [backdrop]);
    closeBtn.focus();
  }

  function renderDashboard(): void {
    const todayLogs = logs.filter((l) => l.logDate === todayStr);
    const todaySpent = todayLogs.reduce((acc, l) => acc + l.priceIdr, 0);
    const todayKcal = todayLogs.reduce((acc, l) => acc + l.kcal, 0);
    const todayRemaining = dailyBudgetIdr - todaySpent;

    const monthlySpent = logs.reduce((acc, l) => acc + l.priceIdr, 0);
    const monthlySaved = Math.max(0, (profile?.monthlyBudgetIdr ?? 0) - monthlySpent);

    const last7Dates = Array.from({ length: 7 }, (_, i) => shiftDate(i - 6));
    const last7Aggregates = last7Dates.map((dateStr) => {
      const dayLogs = logs.filter((l) => l.logDate === dateStr);
      return {
        dateStr,
        label: shortDayLabel(dateStr),
        kcal: dayLogs.reduce((sum, l) => sum + l.kcal, 0),
        price: dayLogs.reduce((sum, l) => sum + l.priceIdr, 0),
      };
    });

    const activeDays = last7Aggregates.filter((d) => d.kcal > 0);
    const avgKcal =
      activeDays.length > 0
        ? Math.round(activeDays.reduce((s, d) => s + d.kcal, 0) / activeDays.length)
        : 0;

    const instantCount7Days = logs.filter((l) => {
      if (l.logDate < sevenDaysAgoStr || !l.menuId) return false;
      return Boolean(menuMap.get(l.menuId)?.isInstantNoodle);
    }).length;

    const kpiTodayEl = createEl('p', {
      className:
        todayRemaining >= 0
          ? 'mt-1 text-3xl font-extrabold text-slate-900 tabular-nums'
          : 'mt-1 text-3xl font-extrabold text-red-600 tabular-nums',
      text: formatRupiah(todayRemaining),
    });

    const kpiMonthlyEl = createEl('p', {
      className: 'mt-1 text-3xl font-extrabold text-slate-900 tabular-nums',
      text: formatRupiah(monthlySaved),
    });

    const kpiPlatesEl = createEl('p', {
      className: 'mt-1 text-3xl font-extrabold text-slate-900 tabular-nums',
      text: `${logs.length}/90`,
    });

    const kpiGrid = createEl('section', {
      className: 'grid gap-4 md:grid-cols-3',
      children: [
        createEl('div', {
          className: 'sketch-card-emerald rounded-2xl bg-white p-5',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between',
              children: [
                createEl('p', {
                  className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500',
                  text: 'SISA BUDGET HARI INI',
                }),
                createLucideIcon(Wallet, { size: 17, className: 'text-emerald-700' }),
              ],
            }),
            kpiTodayEl,
            createEl('p', {
              className: 'mt-1.5 text-xs text-slate-600 tabular-nums',
              text: `Terpakai ${formatRupiah(todaySpent)} dari ${formatRupiah(dailyBudgetIdr)} · ${formatKalori(todayKcal)}`,
            }),
          ],
        }),
        createEl('div', {
          className: 'rounded-2xl border border-slate-200 bg-white p-5',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between gap-2',
              children: [
                createEl('p', {
                  className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500',
                  text: 'SISA BUDGET 30 HARI',
                }),
                createBadge(
                  monthlySpent <= (profile?.monthlyBudgetIdr ?? 0) ? 'Dompet aman' : 'Agak ngebut',
                  monthlySpent <= (profile?.monthlyBudgetIdr ?? 0) ? 'emerald' : 'red',
                ),
              ],
            }),
            kpiMonthlyEl,
            createEl('p', {
              className: 'mt-1.5 text-xs text-slate-600 tabular-nums',
              text: `Terpakai ${formatRupiah(monthlySpent)} dari ${formatRupiah(profile?.monthlyBudgetIdr ?? 0)}`,
            }),
          ],
        }),
        createEl('div', {
          className: 'sketch-card-amber rounded-2xl bg-amber-50 p-5',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between',
              children: [
                createEl('p', {
                  className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-amber-900',
                  text: 'JURNAL 90 PIRING',
                }),
                createLucideIcon(Award, { size: 17, className: 'text-amber-700' }),
              ],
            }),
            createEl('div', {
              className: 'flex items-baseline gap-1.5',
              children: [
                kpiPlatesEl,
                createEl('span', {
                  className: 'text-sm font-semibold text-slate-600',
                  text: 'piring',
                }),
              ],
            }),
            createEl('div', {
              className: 'mt-1.5 flex items-center justify-between gap-2',
              children: [
                createEl('span', {
                  className: 'text-xs font-medium text-slate-700 tabular-nums',
                  text: `Mi instan 7h: ${instantCount7Days}/2`,
                }),
                createEl('button', {
                  className:
                    'ui-tactile inline-flex min-h-8 items-center gap-1 text-xs font-extrabold text-emerald-800 hover:underline cursor-pointer',
                  attrs: { type: 'button' },
                  children: ['Buka Rapor', createLucideIcon(ArrowRight, { size: 13 })],
                  on: {
                    click: () =>
                      openRaporModal({
                        platesCount: logs.length,
                        monthlySavedIdr: monthlySaved,
                        avgKcal,
                        instantCount: instantCount7Days,
                      }),
                  },
                }),
              ],
            }),
          ],
        }),
      ],
    });

    if (!animatedOnce) {
      animateNumber(kpiTodayEl, 0, todayRemaining, (v) => formatRupiah(Math.round(v)), 260);
      animateNumber(kpiMonthlyEl, 0, monthlySaved, (v) => formatRupiah(Math.round(v)), 280);
      animateNumber(kpiPlatesEl, 0, logs.length, (v) => `${Math.round(v)}/90`, 240);
      animatedOnce = true;
    }

    const chartCanvas = createEl('canvas', {
      attrs: {
        height: '230',
        'aria-label': 'Grafik asupan kalori dan pengeluaran makan 7 hari terakhir',
      },
    });

    const chartCard = createEl('section', {
      className: 'rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7',
      children: [
        createEl('div', {
          className: 'flex flex-wrap items-center justify-between gap-3',
          children: [
            createEl('div', {
              children: [
                createEl('h2', {
                  className: 'text-base font-extrabold text-slate-900',
                  text:
                    chartMetric === 'kcal' ? 'Asupan kalori 7 hari' : 'Pengeluaran makan 7 hari',
                }),
                createEl('p', {
                  className: 'text-xs text-slate-600 tabular-nums',
                  text:
                    chartMetric === 'kcal'
                      ? `Rata-rata ${formatKalori(avgKcal)} · Garis putus-putus = target ${formatKalori(nutrition.targetCalories)}`
                      : `Garis putus-putus = jatah harian ${formatRupiah(dailyBudgetIdr)}`,
                }),
              ],
            }),
            createEl('div', {
              className: 'flex rounded-xl border border-slate-200 bg-slate-100 p-1',
              children: [
                createEl('button', {
                  className:
                    'ui-tactile min-h-9 rounded-lg px-3.5 text-xs cursor-pointer ' +
                    (chartMetric === 'kcal'
                      ? 'bg-white font-bold text-emerald-800 shadow-sm'
                      : 'font-semibold text-slate-600 hover:text-slate-900'),
                  attrs: { type: 'button', 'aria-pressed': String(chartMetric === 'kcal') },
                  text: 'Kalori',
                  on: {
                    click: () => {
                      chartMetric = 'kcal';
                      renderDashboard();
                    },
                  },
                }),
                createEl('button', {
                  className:
                    'ui-tactile min-h-9 rounded-lg px-3.5 text-xs cursor-pointer ' +
                    (chartMetric === 'price'
                      ? 'bg-white font-bold text-emerald-800 shadow-sm'
                      : 'font-semibold text-slate-600 hover:text-slate-900'),
                  attrs: { type: 'button', 'aria-pressed': String(chartMetric === 'price') },
                  text: 'Rupiah',
                  on: {
                    click: () => {
                      chartMetric = 'price';
                      renderDashboard();
                    },
                  },
                }),
              ],
            }),
          ],
        }),
        createEl('div', { className: 'mt-4', children: [chartCanvas] }),
      ],
    });

    function openManualLogModal(): void {
      let mealType: MealType = 'camilan';
      const priceField = createInputField({
        id: 'manual-price',
        name: 'priceIdr',
        label: 'Harga yang dibayar',
        type: 'number',
        value: '10000',
        prefix: 'Rp',
        min: 0,
        step: 500,
        inputMode: 'numeric',
      });
      const kcalField = createInputField({
        id: 'manual-kcal',
        name: 'kcal',
        label: 'Estimasi kalori',
        type: 'number',
        value: '450',
        unit: 'kkal',
        min: 50,
        max: 2500,
        step: 50,
        inputMode: 'numeric',
      });

      const slotSelect = createEl('select', {
        id: 'manual-slot',
        className:
          'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none',
        children: (['sarapan', 'siang', 'malam', 'camilan'] as MealType[]).map((s) =>
          createEl('option', {
            attrs: { value: s, selected: s === mealType ? true : undefined },
            text: COPY.mealSlotLabels[s],
          }),
        ),
        on: {
          change: () => {
            mealType = slotSelect.value as MealType;
          },
        },
      });

      const closeBtn = createEl('button', {
        className:
          'ui-tactile inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer',
        attrs: { type: 'button', 'aria-label': COPY.actions.close },
        children: [createLucideIcon(X, { size: 16 })],
        on: { click: () => replaceContent(modalMount, []) },
      });

      const saveBtn = createButton({
        label: 'Simpan Catatan',
        variant: 'primary',
        type: 'submit',
        fullWidth: true,
      });

      const form = createEl('form', {
        className: 'mt-4 space-y-3.5',
        attrs: { novalidate: '' },
        on: {
          submit: async (e) => {
            e.preventDefault();
            priceField.setError(null);
            kcalField.setError(null);
            const priceIdr = Number(priceField.input.value);
            const kcal = Number(kcalField.input.value);
            if (!Number.isFinite(priceIdr) || priceIdr < 0) {
              priceField.setError('Harga minimal Rp0.');
              triggerErrorShake(form);
              return;
            }
            if (!Number.isFinite(kcal) || kcal < 50 || kcal > 3000) {
              kcalField.setError('Kalori antara 50–3000 kkal.');
              triggerErrorShake(form);
              return;
            }
            saveBtn.setLoading(true, 'Menyimpan...');
            const res = await upsertMyMealLog({
              logDate: todayStr,
              mealType,
              menuId: null,
              priceIdr,
              kcal,
            });
            saveBtn.setLoading(false);
            if (res.error || !res.data) {
              showToast({ message: res.error ?? COPY.errors.unknown });
              return;
            }
            const created = res.data;
            logs = [
              ...logs.filter((l) => !(l.logDate === todayStr && l.mealType === mealType)),
              created,
            ];
            replaceContent(modalMount, []);
            renderDashboard();
            showToast({
              message: `Catatan manual ${COPY.mealSlotLabels[mealType]} tersimpan · ${formatRupiah(priceIdr)}`,
            });
          },
        },
        children: [
          createEl('div', {
            children: [
              createEl('label', {
                className: 'block text-sm font-semibold text-slate-900',
                attrs: { for: 'manual-slot' },
                text: 'Waktu makan',
              }),
              slotSelect,
            ],
          }),
          priceField.wrapper,
          kcalField.wrapper,
          saveBtn,
        ],
      });

      const card = createEl('div', {
        className:
          'anim-sheet-up relative w-full max-w-md rounded-3xl border-[1.5px] border-slate-900 bg-white p-6 shadow-2xl',
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'manual-log-title' },
        children: [
          createEl('div', {
            className: 'flex items-start justify-between gap-2',
            children: [
              createEl('div', {
                children: [
                  createEl('h2', {
                    id: 'manual-log-title',
                    className: 'text-lg font-extrabold text-slate-900',
                    text: 'Catat Makan Manual',
                  }),
                  createEl('p', {
                    className: 'text-xs text-slate-500',
                    text: 'Makan atau jajan di luar paket? Catat di sini biar grafik 7 hari tetap akurat.',
                  }),
                ],
              }),
              closeBtn,
            ],
          }),
          form,
        ],
      });

      const backdrop = createEl('div', {
        className:
          'anim-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4',
        on: {
          click: (e) => {
            if (e.target === backdrop) replaceContent(modalMount, []);
          },
          keydown: (e) => {
            if ((e as KeyboardEvent).key === 'Escape') replaceContent(modalMount, []);
          },
        },
        children: [card],
      });

      replaceContent(modalMount, [backdrop]);
      closeBtn.focus();
    }

    // Checklist 3 slot hari ini (tercatat maupun belum tercatat) + tombol Catat Manual
    const slotsOrder: PlanSlotType[] = ['sarapan', 'siang', 'malam'];
    const checklistCard = createEl('section', {
      className: 'rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5',
      children: [
        createEl('div', {
          className: 'flex flex-wrap items-center justify-between gap-2',
          children: [
            createEl('h2', {
              className: 'text-base font-extrabold text-slate-900',
              text: 'Checklist piring hari ini',
            }),
            createEl('div', {
              className: 'flex items-center gap-2',
              children: [
                createEl('button', {
                  className:
                    'ui-tactile inline-flex min-h-9 items-center gap-1 rounded-lg border border-emerald-600 bg-emerald-50 px-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer',
                  attrs: { type: 'button' },
                  children: [createLucideIcon(Plus, { size: 13 }), 'Catat Manual'],
                  on: { click: openManualLogModal },
                }),
                createEl('a', {
                  className:
                    'inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-emerald-700 hover:underline',
                  attrs: { href: './beranda.html' },
                  children: ['Beranda', createLucideIcon(ArrowRight, { size: 13 })],
                }),
              ],
            }),
          ],
        }),
        createEl('ul', {
          className: 'mt-4 space-y-2.5',
          children: slotsOrder.map((slotKey) => {
            const log = todayLogs.find((l) => l.mealType === slotKey);
            if (!log) {
              return createEl('li', {
                className:
                  'flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-3',
                children: [
                  createEl('div', {
                    className: 'flex items-center gap-2.5',
                    children: [
                      createLucideIcon(Circle, { size: 18, className: 'text-slate-400' }),
                      createEl('div', {
                        children: [
                          createEl('p', {
                            className: 'text-xs font-bold text-slate-700',
                            text: COPY.mealSlotLabels[slotKey],
                          }),
                          createEl('p', {
                            className: 'text-[11px] text-slate-500',
                            text: 'Belum ditandai dimakan',
                          }),
                        ],
                      }),
                    ],
                  }),
                  createEl('a', {
                    className:
                      'ui-tactile inline-flex min-h-9 items-center rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100',
                    attrs: { href: './beranda.html#paket' },
                    text: 'Tandai',
                  }),
                ],
              });
            }

            const menuName =
              (log.menuId ? menuMap.get(log.menuId)?.name : null) ?? COPY.mealSlotLabels[slotKey];
            return createEl('li', {
              className:
                'flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-3',
              children: [
                createEl('div', {
                  className: 'flex min-w-0 items-start gap-2.5',
                  children: [
                    createEl('span', {
                      className:
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white',
                      children: [createLucideIcon(Check, { size: 12 })],
                    }),
                    createEl('div', {
                      className: 'min-w-0',
                      children: [
                        createEl('p', {
                          className:
                            'text-[10px] font-bold uppercase tracking-[0.06em] text-emerald-800',
                          text: COPY.mealSlotLabels[slotKey],
                        }),
                        createEl('p', {
                          className: 'truncate text-xs font-bold text-slate-900',
                          text: menuName,
                        }),
                        createEl('p', {
                          className:
                            'mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-600 tabular-nums',
                          children: [
                            createLucideIcon(Flame, { size: 11, className: 'text-amber-600' }),
                            `${formatKalori(log.kcal)} · ${formatRupiah(log.priceIdr)}`,
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                createEl('button', {
                  className:
                    'ui-tactile inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer',
                  attrs: { type: 'button', 'aria-label': `Hapus catatan ${menuName}` },
                  children: [createLucideIcon(Trash2, { size: 15 })],
                  on: {
                    click: async () => {
                      const ok = await showConfirmDialog({
                        title: 'Hapus catatan makan ini?',
                        description: `Catatan "${menuName}" (${formatRupiah(log.priceIdr)}) akan dihapus dari jurnal hari ini.`,
                        confirmLabel: 'Ya, hapus',
                        cancelLabel: 'Batal',
                        variant: 'danger',
                      });
                      if (!ok) return;
                      await deleteMyMealLog(log.id);
                      logs = logs.filter((l) => l.id !== log.id);
                      renderDashboard();
                      showToast({ message: 'Catatan makan dihapus.' });
                    },
                  },
                }),
              ],
            });
          }),
        }),
      ],
    });

    const mainGrid = createEl('div', {
      className: 'grid items-start gap-5 lg:grid-cols-12',
      children: [chartCard, checklistCard],
    });

    replaceContent(contentWrap, [kpiGrid, mainGrid]);

    if (chartInstance) {
      chartInstance.destroy();
    }

    const targetValue = chartMetric === 'kcal' ? nutrition.targetCalories : dailyBudgetIdr;
    const targetLabel =
      chartMetric === 'kcal'
        ? `Target ${formatKalori(targetValue)}`
        : `Jatah ${formatRupiah(targetValue)}`;
    const values = last7Aggregates.map((d) => (chartMetric === 'kcal' ? d.kcal : d.price));
    const maxVal = Math.max(...values, targetValue) * 1.18;

    const colors = last7Aggregates.map((_, idx) =>
      idx === last7Aggregates.length - 1 ? '#F59E0B' : '#059669',
    );

    chartInstance = new Chart(chartCanvas, {
      type: 'bar',
      data: {
        labels: last7Aggregates.map((d) => d.label),
        datasets: [
          {
            label: chartMetric === 'kcal' ? 'Kalori (kkal)' : 'Pengeluaran (Rp)',
            data: values,
            backgroundColor: colors,
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: 44,
          },
        ],
      },
      options: {
        responsive: true,
        animation: { duration: 240 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const v = Number(ctx.raw ?? 0);
                return chartMetric === 'kcal' ? formatKalori(v) : formatRupiah(v);
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            suggestedMax: maxVal,
            grid: { color: '#F1F5F9' },
            ticks: { color: '#64748B', font: { size: 11 } },
          },
          x: {
            grid: { display: false },
            ticks: { color: '#475569', font: { size: 11, weight: 600 } },
          },
        },
      },
      plugins: [createTargetLinePlugin(targetValue, targetLabel)],
    });
  }

  renderDashboard();
  replaceContent(root, [
    createAppShell({
      activeTab: 'budget',
      title: 'Dashboard Budget & Gizi',
      subtitle: 'Pantau sisa uang makan & tren kalori 7 hari biar saldo nggak kaget di akhir bulan',
      headerAction: createButton({
        label: 'Buka Rapor 90 Piring',
        variant: 'accent',
        icon: Award,
        onClick: () => {
          const monthlySpent = logs.reduce((acc, l) => acc + l.priceIdr, 0);
          const monthlySaved = Math.max(0, (profile.monthlyBudgetIdr ?? 0) - monthlySpent);
          const last7Dates = new Set(Array.from({ length: 7 }, (_, i) => shiftDate(i - 6)));
          const last7Logs = logs.filter((l) => last7Dates.has(l.logDate));
          const activeDays = new Set(last7Logs.map((l) => l.logDate)).size;
          const avgKcal =
            activeDays > 0 ? Math.round(last7Logs.reduce((s, l) => s + l.kcal, 0) / activeDays) : 0;
          const instantCount = logs.filter(
            (l) =>
              l.logDate >= sevenDaysAgoStr &&
              Boolean(l.menuId && menuMap.get(l.menuId)?.isInstantNoodle),
          ).length;

          openRaporModal({
            platesCount: logs.length,
            monthlySavedIdr: monthlySaved,
            avgKcal,
            instantCount,
          });
        },
      }),
      content: contentWrap,
    }),
    modalMount,
  ]);
}

void initPage();
