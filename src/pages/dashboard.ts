import '../styles/main.css';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Award, Download, Flame, Trash2, Wallet, X } from 'lucide';
import { getCurrentUser, signInAsDemoJudge } from '../api/auth';
import { deleteMyMealLog, fetchMyMealLogs } from '../api/logs';
import { fetchCities, fetchMenusByCity } from '../api/menus';
import { fetchMyProfile } from '../api/profile';
import {
  createAppHeader,
  createBadge,
  createBottomNav,
  createButton,
  createEmptyState,
  createLulusTanggalTuaStamp,
  createSiNasiIllustration,
  createSkeletonList,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { formatKalori, formatRupiah, toLocalISODate } from '../lib/format';
import { calculateDailyBudget, calculateNutritionProfile } from '../services';
import type { MealLog, MenuItem } from '../types/domain';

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

  // Latar gelap Slate-900
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Bingkai emerald tipis
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.fillStyle = '#34D399';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('RAPOR 90 PIRING · NGEKOSSEHAT', 56, 86);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`${stats.displayName}, bulan ini kamu...`, 56, 146);

  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText(String(stats.platesCount), 56, 268);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('dari 90 piring tercatat', 210, 255);

  const cards = [
    { label: 'Sisa budget aman', val: formatRupiah(stats.monthlySavedIdr) },
    { label: 'Rata-rata kalori/hari', val: formatKalori(stats.avgKcal) },
    { label: 'Mi instan minggu ini', val: `${stats.instantCount}/2 batas sehat` },
    { label: 'Status tanggal tua', val: 'LULUS TANGGAL TUA ✓' },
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
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(c.label, x + 22, y + 48);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(c.val, x + 22, y + 100);
  });

  ctx.fillStyle = '#A7F3D0';
  ctx.font = 'italic 24px sans-serif';
  ctx.fillText('“Kenyang itu direncanakan, bukan kebetulan.”', 56, 760);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '18px sans-serif';
  ctx.fillText('#NgekosSehat · IT Competition 2026', 56, 880);

  const link = document.createElement('a');
  link.download = 'rapor-90-piring-ngekossehat.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

async function initPage(): Promise<void> {
  if (!root) return;

  const header = createAppHeader({ title: 'Dashboard Budget & Gizi' });
  replaceContent(root, [
    header,
    createEl('div', {
      className: 'mx-auto max-w-md px-4 py-6 lg:max-w-5xl',
      children: [createSkeletonList(3, 'Memuat dashboard jurnal makan')],
    }),
    createBottomNav('budget'),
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
      header,
      createEl('div', {
        className: 'mx-auto max-w-md px-4 py-8',
        children: [
          createEmptyState({
            title: 'Profil gizi belum lengkap',
            description:
              'Lengkapi profil gizi terlebih dahulu untuk memantau target kalori dan budget.',
            actionLabel: 'Isi Profil Gizi',
            onAction: () => {
              window.location.href = '/profil-gizi.html';
            },
          }),
        ],
      }),
      createBottomNav('budget'),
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
  const modalMount = createEl('div');
  const contentWrap = createEl('div', {
    className: 'mx-auto max-w-md space-y-4 px-4 pt-4 pb-24 lg:max-w-5xl',
  });

  function openRaporModal(stats: {
    platesCount: number;
    monthlySavedIdr: number;
    avgKcal: number;
    instantCount: number;
  }): void {
    const closeBtn = createEl('button', {
      className:
        'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-slate-800 text-white hover:bg-slate-700',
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
        'relative w-full max-w-md rounded-3xl border-[1.5px] border-emerald-500 bg-slate-900 p-6 text-white shadow-2xl',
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
          className: 'mt-4 flex items-center justify-between rounded-2xl bg-slate-800 p-3',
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
      className: 'fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4',
      on: {
        click: (e) => {
          if (e.target === backdrop) replaceContent(modalMount, []);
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

    // Hitung 7 hari terakhir untuk grafik & rata-rata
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

    const kpiGrid = createEl('section', {
      className: 'grid gap-3 lg:grid-cols-3',
      children: [
        createEl('div', {
          className: 'sketch-card-emerald rounded-2xl bg-white p-4',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between',
              children: [
                createEl('p', {
                  className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500',
                  text: 'SISA BUDGET HARI INI',
                }),
                createLucideIcon(Wallet, { size: 17, className: 'text-emerald-600' }),
              ],
            }),
            createEl('p', {
              className:
                todayRemaining >= 0
                  ? 'mt-1 text-3xl font-extrabold text-slate-900 tabular-nums'
                  : 'mt-1 text-3xl font-extrabold text-red-600 tabular-nums',
              text: formatRupiah(todayRemaining),
            }),
            createEl('p', {
              className: 'mt-1 text-xs text-slate-600 tabular-nums',
              text: `Terpakai ${formatRupiah(todaySpent)} dari ${formatRupiah(dailyBudgetIdr)} · ${formatKalori(todayKcal)}`,
            }),
          ],
        }),
        createEl('div', {
          className: 'rounded-2xl border border-slate-200 bg-white p-4',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between',
              children: [
                createEl('p', {
                  className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500',
                  text: 'BUDGET 30 HARI',
                }),
                createBadge(
                  monthlySpent <= (profile?.monthlyBudgetIdr ?? 0) ? 'On track' : 'Lewat batas',
                  monthlySpent <= (profile?.monthlyBudgetIdr ?? 0) ? 'emerald' : 'red',
                ),
              ],
            }),
            createEl('p', {
              className: 'mt-1 text-2xl font-extrabold text-slate-900 tabular-nums',
              text: formatRupiah(monthlySaved),
            }),
            createEl('p', {
              className: 'mt-1 text-xs text-slate-600 tabular-nums',
              text: `Sisa dari jatah ${formatRupiah(profile?.monthlyBudgetIdr ?? 0)}`,
            }),
          ],
        }),
        createEl('div', {
          className: 'sketch-card-amber rounded-2xl bg-amber-50 p-4',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between',
              children: [
                createEl('p', {
                  className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-amber-800',
                  text: 'JURNAL 90 PIRING',
                }),
                createLucideIcon(Award, { size: 17, className: 'text-amber-700' }),
              ],
            }),
            createEl('p', {
              className: 'mt-1 text-2xl font-extrabold text-slate-900 tabular-nums',
              text: `${logs.length}/90 piring`,
            }),
            createEl('div', {
              className: 'mt-2 flex items-center justify-between gap-2',
              children: [
                createEl('span', {
                  className: 'text-xs font-medium text-slate-700',
                  text: `Mi instan 7h: ${instantCount7Days}/2`,
                }),
                createEl('button', {
                  className: 'min-h-11 text-xs font-extrabold text-emerald-700 underline',
                  attrs: { type: 'button' },
                  text: 'Buka Rapor →',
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

    // Kartu Grafik Chart.js 7 Hari
    const chartCanvas = createEl('canvas', {
      attrs: {
        height: '210',
        'aria-label': 'Grafik asupan kalori dan pengeluaran makan 7 hari terakhir',
      },
    });

    const chartCard = createEl('section', {
      className: 'rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7',
      children: [
        createEl('div', {
          className: 'flex flex-wrap items-center justify-between gap-2',
          children: [
            createEl('div', {
              children: [
                createEl('h2', {
                  className: 'text-base font-bold text-slate-900',
                  text:
                    chartMetric === 'kcal' ? 'Asupan kalori 7 hari' : 'Pengeluaran makan 7 hari',
                }),
                createEl('p', {
                  className: 'text-xs text-slate-600 tabular-nums',
                  text:
                    chartMetric === 'kcal'
                      ? `Rata-rata ${formatKalori(avgKcal)} · Target ${formatKalori(nutrition.targetCalories)}`
                      : `Jatah harian ${formatRupiah(dailyBudgetIdr)}`,
                }),
              ],
            }),
            createEl('div', {
              className: 'flex rounded-full border border-slate-200 bg-slate-50 p-0.5',
              children: [
                createEl('button', {
                  className:
                    chartMetric === 'kcal'
                      ? 'min-h-11 rounded-full bg-emerald-700 px-3 text-xs font-bold text-white'
                      : 'min-h-11 rounded-full px-3 text-xs font-semibold text-slate-600',
                  attrs: { type: 'button' },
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
                    chartMetric === 'price'
                      ? 'min-h-11 rounded-full bg-emerald-700 px-3 text-xs font-bold text-white'
                      : 'min-h-11 rounded-full px-3 text-xs font-semibold text-slate-600',
                  attrs: { type: 'button' },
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

    // Riwayat hari ini + tombol menuju racik paket
    const historyCard = createEl('section', {
      className: 'rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-5',
      children: [
        createEl('div', {
          className: 'flex items-center justify-between',
          children: [
            createEl('h2', {
              className: 'text-base font-bold text-slate-900',
              text: 'Riwayat hari ini',
            }),
            createEl('a', {
              className: 'text-xs font-bold text-emerald-700 underline',
              attrs: { href: '/beranda.html' },
              text: '+ Catat di Beranda',
            }),
          ],
        }),
        todayLogs.length === 0
          ? createEl('p', {
              className: 'mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600',
              text: 'Belum ada makan yang ditandai hari ini. Buka Beranda lalu klik “Tandai dimakan”.',
            })
          : createEl('ul', {
              className: 'mt-3 divide-y divide-slate-100',
              children: todayLogs.map((log) => {
                const menuName =
                  (log.menuId ? menuMap.get(log.menuId)?.name : null) ??
                  COPY.mealSlotLabels[log.mealType];
                return createEl('li', {
                  className: 'flex items-center justify-between gap-2 py-2.5',
                  children: [
                    createEl('div', {
                      className: 'min-w-0',
                      children: [
                        createEl('p', {
                          className:
                            'text-[10px] font-bold uppercase tracking-[0.08em] text-emerald-700',
                          text: COPY.mealSlotLabels[log.mealType],
                        }),
                        createEl('p', {
                          className: 'truncate text-xs font-bold text-slate-900',
                          text: menuName,
                        }),
                        createEl('p', {
                          className: 'text-xs text-slate-500 tabular-nums',
                          children: [
                            createLucideIcon(Flame, { size: 12, className: 'inline mr-1' }),
                            `${formatKalori(log.kcal)} · ${formatRupiah(log.priceIdr)}`,
                          ],
                        }),
                      ],
                    }),
                    createEl('button', {
                      className:
                        'inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600',
                      attrs: { type: 'button', 'aria-label': `Hapus catatan ${menuName}` },
                      children: [createLucideIcon(Trash2, { size: 16 })],
                      on: {
                        click: async () => {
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
      className: 'grid gap-4 lg:grid-cols-12',
      children: [chartCard, historyCard],
    });

    replaceContent(contentWrap, [kpiGrid, mainGrid]);

    if (chartInstance) {
      chartInstance.destroy();
    }

    const values = last7Aggregates.map((d) => (chartMetric === 'kcal' ? d.kcal : d.price));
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
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#F1F5F9' },
          },
          x: {
            grid: { display: false },
          },
        },
      },
    });
  }

  renderDashboard();
  replaceContent(root, [header, contentWrap, modalMount, createBottomNav('budget')]);
}

void initPage();
