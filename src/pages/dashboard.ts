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
    const closeRapor = (): void => {
      replaceContent(modalMount, []);
      document.body.style.overflow = '';
    };

    const closeBtn = createEl('button', {
      className:
        'ui-tactile inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-white hover:bg-slate-700 cursor-pointer',
      attrs: { type: 'button', 'aria-label': COPY.actions.close },
      children: [createLucideIcon(X, { size: 18 })],
      on: {
        click: closeRapor,
      },
    });

    const card = createEl('div', {
      className:
        'anim-sheet-up modal-frame-outer max-h-[90vh] w-full max-w-md rounded-t-3xl !border-emerald-500 !bg-[#0F172A] text-white sm:rounded-3xl',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rapor-modal-title' },
      children: [
        createEl('div', {
          className:
            'flex items-center justify-between gap-3 border-b border-slate-800 bg-[#0F172A] px-5 py-4',
          children: [
            createEl('p', {
              className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-400',
              text: 'RAPOR 90 PIRING · REKAP 30 HARI',
            }),
            closeBtn,
          ],
        }),
        createEl('div', {
          className: 'modal-scroll-body px-5 py-5',
          children: [
            createEl('h2', {
              id: 'rapor-modal-title',
              className: 'font-hand text-3xl text-white',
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
                  className: 'rounded-2xl border border-slate-700/80 bg-slate-800/85 p-3',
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
              className:
                'mt-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-700/70 bg-slate-800/90 p-3.5',
              children: [
                createLulusTanggalTuaStamp(64),
                createSiNasiIllustration(58),
                createEl('p', {
                  className: 'max-w-[170px] text-xs leading-relaxed text-slate-200',
                  text: 'Bulan depan kita jaga ritme gizi & dompet tetap seimbang lagi ya!',
                }),
              ],
            }),
            createButton({
              label: 'Simpan sebagai gambar (PNG)',
              variant: 'accent',
              icon: Download,
              fullWidth: true,
              className: 'mt-5',
              onClick: () => {
                downloadRaporPng({
                  displayName: profile?.displayName ?? 'Raka',
                  ...stats,
                });
                showToast({ message: 'Rapor 90 Piring diunduh sebagai gambar PNG!' });
              },
            }),
          ],
        }),
      ],
    });

    const backdrop = createEl('div', {
      className:
        'anim-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/70 sm:items-center sm:p-4',
      on: {
        click: (e) => {
          if (e.target === backdrop) closeRapor();
        },
        keydown: (e) => {
          if ((e as KeyboardEvent).key === 'Escape') closeRapor();
        },
      },
      children: [card],
    });

    document.body.style.overflow = 'hidden';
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

    const todayUsagePct =
      dailyBudgetIdr > 0 ? Math.min(100, Math.round((todaySpent / dailyBudgetIdr) * 100)) : 0;
    const isTodayOver = todayRemaining < 0;
    const isTodayTight = !isTodayOver && todayUsagePct >= 80;

    const kpiTodayEl = createEl('p', {
      className: isTodayOver
        ? 'mt-2 text-3xl font-extrabold tracking-tight text-red-400 tabular-nums sm:text-4xl'
        : 'mt-2 text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl',
      text: formatRupiah(todayRemaining),
    });

    const kpiMonthlyEl = createEl('p', {
      className:
        'mt-2 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-3xl',
      text: formatRupiah(monthlySaved),
    });

    const kpiPlatesEl = createEl('p', {
      className:
        'mt-2 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-3xl',
      text: `${logs.length}/90`,
    });

    const monthlyTotalBudget = profile?.monthlyBudgetIdr ?? 0;
    const monthlyUsagePct =
      monthlyTotalBudget > 0
        ? Math.min(100, Math.round((monthlySpent / monthlyTotalBudget) * 100))
        : 0;

    const kpiGrid = createEl('section', {
      className: 'grid gap-4 lg:grid-cols-12',
      children: [
        createEl('div', {
          className:
            'receipt-ticket flex flex-col justify-between rounded-3xl bg-[#0F172A] p-5 text-white lg:col-span-5',
          children: [
            createEl('div', {
              children: [
                createEl('div', {
                  className: 'flex items-center justify-between gap-2',
                  children: [
                    createEl('p', {
                      className:
                        'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-300',
                      text: 'SISA BUDGET HARI INI',
                    }),
                    createEl('span', {
                      className:
                        'inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400',
                      children: [createLucideIcon(Wallet, { size: 17 })],
                    }),
                  ],
                }),
                kpiTodayEl,
                createEl('div', {
                  className: 'mt-3 space-y-1.5',
                  children: [
                    createEl('div', {
                      className: 'h-2 w-full overflow-hidden rounded-full bg-slate-800',
                      children: [
                        createEl('div', {
                          className:
                            'h-full rounded-full transition-all duration-300 ' +
                            (isTodayOver
                              ? 'bg-red-500'
                              : isTodayTight
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'),
                          attrs: { style: `width: ${todayUsagePct}%` },
                        }),
                      ],
                    }),
                    createEl('div', {
                      className:
                        'flex items-center justify-between text-[11px] font-medium text-slate-300 tabular-nums',
                      children: [
                        createEl('span', { text: `${todayUsagePct}% jatah terpakai` }),
                        createEl('span', {
                          className: isTodayOver
                            ? 'font-bold text-red-300'
                            : isTodayTight
                              ? 'font-bold text-amber-300'
                              : 'font-bold text-emerald-300',
                          text: formatKalori(todayKcal),
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            createEl('p', {
              className: 'dashed-receipt-rule-dark mt-3.5 pt-3 text-xs text-slate-300 tabular-nums',
              text: `Terpakai ${formatRupiah(todaySpent)} dari ${formatRupiah(dailyBudgetIdr)}`,
            }),
          ],
        }),
        createEl('div', {
          className: 'grid gap-4 sm:grid-cols-2 lg:col-span-7',
          children: [
            createEl('div', {
              className: 'warm-card flex flex-col justify-between rounded-2xl p-5',
              children: [
                createEl('div', {
                  children: [
                    createEl('div', {
                      className: 'flex items-center justify-between gap-2',
                      children: [
                        createEl('p', {
                          className:
                            'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500',
                          text: 'SISA BUDGET 30 HARI',
                        }),
                        createBadge(
                          monthlySpent <= monthlyTotalBudget ? 'Dompet aman' : 'Agak ngebut',
                          monthlySpent <= monthlyTotalBudget ? 'emerald' : 'red',
                        ),
                      ],
                    }),
                    kpiMonthlyEl,
                  ],
                }),
                createEl('div', {
                  className: 'mt-3 space-y-1.5',
                  children: [
                    createEl('div', {
                      className: 'h-1.5 w-full overflow-hidden rounded-full bg-[#F2EDE4]',
                      children: [
                        createEl('div', {
                          className:
                            monthlySpent <= monthlyTotalBudget
                              ? 'h-full rounded-full bg-emerald-600'
                              : 'h-full rounded-full bg-red-600',
                          attrs: { style: `width: ${monthlyUsagePct}%` },
                        }),
                      ],
                    }),
                    createEl('p', {
                      className: 'text-xs text-slate-600 tabular-nums',
                      text: `Terpakai ${formatRupiah(monthlySpent)} dari ${formatRupiah(monthlyTotalBudget)}`,
                    }),
                  ],
                }),
              ],
            }),
            createEl('div', {
              className:
                'sketch-card-amber flex flex-col justify-between rounded-2xl bg-[#FEF3C7]/75 p-5',
              children: [
                createEl('div', {
                  children: [
                    createEl('div', {
                      className: 'flex items-center justify-between gap-2',
                      children: [
                        createEl('p', {
                          className:
                            'text-[11px] font-bold uppercase tracking-[0.08em] text-[#B45309]',
                          text: 'JURNAL 90 PIRING',
                        }),
                        createLucideIcon(Award, { size: 17, className: 'text-[#B45309]' }),
                      ],
                    }),
                    createEl('div', {
                      className: 'flex items-baseline gap-1.5',
                      children: [
                        kpiPlatesEl,
                        createEl('span', {
                          className: 'text-sm font-semibold text-slate-700',
                          text: 'piring',
                        }),
                      ],
                    }),
                  ],
                }),
                createEl('div', {
                  className: 'mt-3 flex flex-wrap items-center justify-between gap-2',
                  children: [
                    createEl('span', {
                      className:
                        'rounded-lg border border-amber-300/80 bg-white/80 px-2 py-1 text-xs font-semibold text-slate-700 tabular-nums',
                      text: `Mi instan 7h: ${instantCount7Days}/2`,
                    }),
                    createEl('button', {
                      className:
                        'ui-tactile inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-extrabold text-emerald-800 hover:bg-amber-200/50 hover:underline cursor-pointer',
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
        'aria-label': 'Grafik asupan kalori dan pengeluaran makan 7 hari terakhir',
      },
    });

    const chartCard = createEl('section', {
      className: 'warm-card min-w-0 overflow-hidden rounded-2xl p-4 sm:p-5 lg:col-span-7',
      children: [
        createEl('div', {
          className: 'flex flex-wrap items-center justify-between gap-3',
          children: [
            createEl('div', {
              className: 'min-w-0',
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
              className: 'flex shrink-0 rounded-xl border border-[#E4DDD0] bg-[#F2EDE4] p-1',
              children: [
                createEl('button', {
                  className:
                    'ui-tactile min-h-10 rounded-lg px-3.5 text-xs cursor-pointer ' +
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
                    'ui-tactile min-h-10 rounded-lg px-3.5 text-xs cursor-pointer ' +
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
        createEl('div', {
          className: 'relative mt-4 h-60 w-full min-w-0 overflow-hidden sm:h-72',
          children: [chartCanvas],
        }),
      ],
    });

    function openManualLogModal(): void {
      let mealType: MealType = 'camilan';
      const closeManualModal = (): void => {
        replaceContent(modalMount, []);
        document.body.style.overflow = '';
      };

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
          'mt-1.5 min-h-11 w-full rounded-xl border-[1.5px] border-[#D6CFC2] bg-white px-3 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none',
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
          'ui-tactile inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-[#E4DDD0] bg-white text-slate-600 hover:bg-[#F2EDE4] cursor-pointer',
        attrs: { type: 'button', 'aria-label': COPY.actions.close },
        children: [createLucideIcon(X, { size: 17 })],
        on: { click: closeManualModal },
      });

      const saveBtn = createButton({
        label: 'Simpan Catatan',
        variant: 'primary',
        type: 'submit',
        fullWidth: true,
      });

      const form = createEl('form', {
        className: 'space-y-3.5',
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
            closeManualModal();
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
          'anim-sheet-up modal-frame-outer max-h-[90vh] w-full max-w-md rounded-t-3xl sm:rounded-3xl',
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'manual-log-title' },
        children: [
          createEl('div', {
            className:
              'flex items-start justify-between gap-3 border-b border-[#E4DDD0] bg-[#FAF8F5] px-5 py-4',
            children: [
              createEl('div', {
                children: [
                  createEl('h2', {
                    id: 'manual-log-title',
                    className: 'text-lg font-extrabold text-slate-900',
                    text: 'Catat Makan Manual',
                  }),
                  createEl('p', {
                    className: 'mt-0.5 text-xs text-slate-600',
                    text: 'Makan atau jajan di luar paket? Catat di sini biar grafik 7 hari tetap akurat.',
                  }),
                ],
              }),
              closeBtn,
            ],
          }),
          createEl('div', {
            className: 'modal-scroll-body px-5 py-4',
            children: [form],
          }),
        ],
      });

      const backdrop = createEl('div', {
        className:
          'anim-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 sm:items-center sm:p-4',
        on: {
          click: (e) => {
            if (e.target === backdrop) closeManualModal();
          },
          keydown: (e) => {
            if ((e as KeyboardEvent).key === 'Escape') closeManualModal();
          },
        },
        children: [card],
      });

      document.body.style.overflow = 'hidden';
      replaceContent(modalMount, [backdrop]);
      closeBtn.focus();
    }

    // Checklist 3 slot hari ini (tercatat maupun belum tercatat) + tombol Catat Manual
    const slotsOrder: PlanSlotType[] = ['sarapan', 'siang', 'malam'];
    const checklistCard = createEl('section', {
      className: 'warm-card rounded-2xl p-5 lg:col-span-5',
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
                    'ui-tactile inline-flex min-h-10 items-center gap-1 rounded-xl border border-emerald-600 bg-[#ECFDF5] px-3 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer',
                  attrs: { type: 'button' },
                  children: [createLucideIcon(Plus, { size: 13 }), 'Catat Manual'],
                  on: { click: openManualLogModal },
                }),
                createEl('a', {
                  className:
                    'inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-bold text-slate-600 hover:text-emerald-700 hover:underline',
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
                  'flex items-center justify-between gap-3 rounded-xl border border-dashed border-[#D6CFC2] bg-[#FAF8F5] px-3.5 py-3',
                children: [
                  createEl('div', {
                    className: 'flex items-center gap-2.5',
                    children: [
                      createLucideIcon(Circle, { size: 18, className: 'text-slate-400' }),
                      createEl('div', {
                        children: [
                          createEl('p', {
                            className: 'text-xs font-bold text-slate-800',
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
                      'ui-tactile inline-flex min-h-10 items-center rounded-xl border border-[#D6CFC2] bg-white px-3 text-xs font-bold text-slate-800 hover:border-slate-900 hover:bg-[#F2EDE4]',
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
                'flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3.5 py-3',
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
                    'ui-tactile inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer',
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
      className: 'grid grid-cols-1 items-start gap-5 lg:grid-cols-12',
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
        maintainAspectRatio: false,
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
            grid: { color: '#E4DDD0' },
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
      headerAction: createEl('button', {
        className:
          'sketch-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-extrabold text-slate-900 hover:bg-amber-400 sm:min-h-11 sm:px-4 sm:text-sm cursor-pointer',
        attrs: { type: 'button', 'aria-label': 'Buka Rapor 90 Piring' },
        children: [
          createLucideIcon(Award, { size: 15 }),
          createEl('span', { className: 'sm:hidden', text: 'Rapor' }),
          createEl('span', { className: 'hidden sm:inline', text: 'Buka Rapor 90 Piring' }),
        ],
        on: {
          click: () => {
            const monthlySpent = logs.reduce((acc, l) => acc + l.priceIdr, 0);
            const monthlySaved = Math.max(0, (profile.monthlyBudgetIdr ?? 0) - monthlySpent);
            const last7Dates = new Set(Array.from({ length: 7 }, (_, i) => shiftDate(i - 6)));
            const last7Logs = logs.filter((l) => last7Dates.has(l.logDate));
            const activeDays = new Set(last7Logs.map((l) => l.logDate)).size;
            const avgKcal =
              activeDays > 0
                ? Math.round(last7Logs.reduce((s, l) => s + l.kcal, 0) / activeDays)
                : 0;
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
        },
      }),
      content: contentWrap,
    }),
    modalMount,
  ]);
}

void initPage();
