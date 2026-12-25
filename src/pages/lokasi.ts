import '../styles/main.css';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Megaphone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Store,
  X,
} from 'lucide';
import { fetchFoodPrices, submitFoodPriceReport } from '../api/foodPrices';
import { fetchCities, fetchMenusByCity } from '../api/menus';
import { fetchApprovedPlaces, submitPlace } from '../api/places';
import {
  createAppShell,
  createBadge,
  createBuTiniAvatar,
  createButton,
  createEmptyState,
  createInputField,
  createSiNasiIllustration,
  createSkeletonList,
  showConfirmDialog,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { formatRupiah } from '../lib/format';
import { triggerErrorShake } from '../lib/motion';
import { previewCommodityPriceImpact } from '../services';
import type {
  City,
  FoodCommodityCategory,
  FoodPriceItem,
  MenuItem,
  Place,
  PlaceType,
} from '../types/domain';

const root = document.getElementById('app');

const CATEGORY_LABELS: Record<'semua' | FoodCommodityCategory, string> = {
  semua: 'Semua',
  pokok: 'Bahan Pokok',
  protein: 'Protein',
  sayur: 'Sayur',
  bumbu: 'Bumbu & Minyak',
};

async function initPage(): Promise<void> {
  if (!root) return;

  replaceContent(root, [
    createAppShell({
      activeTab: 'lokasi',
      title: 'Lokasi & Harga Pangan',
      subtitle: 'Direktori warung ramah mahasiswa dan patokan harga pasar Kab. Indramayu',
      content: createSkeletonList(3, 'Memuat lokasi & harga pangan Indramayu'),
    }),
  ]);

  const [citiesRes, placesRes, pricesRes] = await Promise.all([
    fetchCities(),
    fetchApprovedPlaces(),
    fetchFoodPrices(),
  ]);
  const cities: City[] = citiesRes.data ?? [];
  const allPlaces: Place[] = placesRes.data ?? [];
  const foodPrices: FoodPriceItem[] = pricesRes.data ?? [];
  const defaultCityId = cities.find((c) => c.name === 'Indramayu')?.id ?? cities[0]?.id ?? '';
  const menusRes = await fetchMenusByCity(defaultCityId);
  const allMenus: MenuItem[] = menusRes.data ?? [];
  const modalMount = createEl('div');

  let activeCityId = cities.find((c) => c.name === 'Indramayu')?.id ?? cities[0]?.id ?? '';
  let activeTab: 'places' | 'prices' =
    window.location.hash === '#harga-pangan' ? 'prices' : 'places';
  let activeFilter: 'semua' | PlaceType = 'semua';
  let activeFoodCat: 'semua' | FoodCommodityCategory = 'semua';
  let searchQuery = '';
  let foodSearch = '';
  let viewMode: 'list' | 'form' | 'submitted' = 'list';
  let submittedPlaceName = '';

  const container = createEl('div', { className: 'space-y-4' });

  function renderTopTabBar(): HTMLElement {
    return createEl('div', {
      className:
        'flex flex-col gap-2.5 rounded-2xl border border-[#E4DDD0] bg-[#F2EDE4] p-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between',
      children: [
        createEl('div', {
          className: 'grid grid-cols-1 gap-1.5 sm:flex sm:flex-wrap',
          attrs: { role: 'tablist', 'aria-label': 'Mode tampilan lokasi' },
          children: [
            createEl('button', {
              className:
                'ui-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm cursor-pointer sm:w-auto sm:justify-start ' +
                (activeTab === 'places'
                  ? 'bg-[#047857] font-bold text-white shadow-sm'
                  : 'border border-[#E4DDD0] bg-white font-semibold text-slate-700 hover:border-slate-900 hover:text-slate-900'),
              attrs: {
                type: 'button',
                role: 'tab',
                'aria-selected': String(activeTab === 'places'),
              },
              children: [
                createLucideIcon(Store, { size: 16 }),
                `Warung & Pasar (${allPlaces.length})`,
              ],
              on: {
                click: () => {
                  activeTab = 'places';
                  viewMode = 'list';
                  window.history.replaceState(null, '', '#warung');
                  render();
                },
              },
            }),
            createEl('button', {
              className:
                'ui-tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm cursor-pointer sm:w-auto sm:justify-start ' +
                (activeTab === 'prices'
                  ? 'bg-[#047857] font-bold text-white shadow-sm'
                  : 'border border-[#E4DDD0] bg-white font-semibold text-slate-700 hover:border-slate-900 hover:text-slate-900'),
              attrs: {
                type: 'button',
                role: 'tab',
                'aria-selected': String(activeTab === 'prices'),
              },
              children: [
                createLucideIcon(ShoppingBasket, { size: 16 }),
                `Patokan Harga Pangan (${foodPrices.length})`,
              ],
              on: {
                click: () => {
                  activeTab = 'prices';
                  viewMode = 'list';
                  window.history.replaceState(null, '', '#harga-pangan');
                  render();
                },
              },
            }),
          ],
        }),
        activeTab === 'places' && viewMode === 'list'
          ? createButton({
              label: 'Tambah Info Warung',
              variant: 'accent',
              icon: Plus,
              className: 'w-full sm:w-auto',
              onClick: () => {
                viewMode = 'form';
                render();
              },
            })
          : createEl('a', {
              className:
                'ui-tactile inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[#D6CFC2] bg-white px-4 text-xs font-bold text-slate-800 hover:border-slate-900 hover:bg-[#FAF8F5] sm:w-auto',
              attrs: { href: './admin.html' },
              children: [
                createLucideIcon(ShieldCheck, { size: 15, className: 'text-emerald-700' }),
                'Kelola di Admin',
              ],
            }),
      ],
    });
  }

  function renderPlacesList(): HTMLElement[] {
    const city = cities.find((c) => c.id === activeCityId);
    const filtered = allPlaces.filter((place) => {
      if (activeFilter !== 'semua' && place.type !== activeFilter) return false;
      if (place.cityId && activeCityId && place.cityId !== activeCityId) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return place.name.toLowerCase().includes(q) || place.address.toLowerCase().includes(q);
      }
      return true;
    });

    const controlRow = createEl('section', {
      className: 'grid gap-4 rounded-2xl border border-[#E4DDD0] bg-[#F2EDE4] p-4 lg:grid-cols-12',
      children: [
        createEl('div', {
          className: 'lg:col-span-5',
          children: [
            createInputField({
              id: 'place-search',
              name: 'search',
              label: 'Cari warung atau pasar',
              type: 'search',
              value: searchQuery,
              placeholder: 'Cari warteg, pasar, atau jalan...',
              onInput: (val) => {
                searchQuery = val;
                const gridWrap = document.getElementById('places-grid-wrap');
                if (gridWrap) replaceContent(gridWrap, buildPlaceCards());
              },
            }).wrapper,
          ],
        }),
        createEl('div', {
          className: 'space-y-2.5 lg:col-span-7',
          children: [
            createEl('p', {
              className: 'text-xs font-bold text-slate-700',
              text: 'Kategori & indeks kota',
            }),
            createEl('div', {
              className: 'flex flex-wrap gap-1.5',
              children: (
                [
                  { key: 'semua', label: 'Semua' },
                  { key: 'warung', label: 'Warteg / Warung' },
                  { key: 'pasar', label: 'Pasar' },
                  { key: 'toko', label: 'Toko / Katering' },
                ] as const
              ).map((item) => {
                const active = activeFilter === item.key;
                return createEl('button', {
                  className:
                    'ui-tactile inline-flex min-h-10 items-center gap-1 rounded-full px-3.5 text-xs cursor-pointer ' +
                    (active
                      ? 'border-[1.5px] border-emerald-700 bg-[#ECFDF5] font-bold text-emerald-800'
                      : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:border-slate-900 hover:bg-[#FAF8F5]'),
                  attrs: { type: 'button', 'aria-pressed': String(active) },
                  children: [active ? createLucideIcon(Check, { size: 13 }) : null, item.label],
                  on: {
                    click: () => {
                      activeFilter = item.key;
                      render();
                    },
                  },
                });
              }),
            }),
            createEl('div', {
              className: 'flex flex-wrap items-center gap-1.5 pt-0.5',
              children: [
                createEl('button', {
                  className:
                    'ui-tactile min-h-10 rounded-full px-3 text-[11px] cursor-pointer ' +
                    (!activeCityId
                      ? 'border border-[#0F172A] bg-[#0F172A] font-bold text-white'
                      : 'border border-[#D6CFC2] bg-white font-semibold text-slate-700 hover:bg-[#FAF8F5]'),
                  attrs: { type: 'button' },
                  text: 'Semua Kota',
                  on: {
                    click: () => {
                      activeCityId = '';
                      render();
                    },
                  },
                }),
                ...cities.map((c) => {
                  const active = c.id === activeCityId;
                  return createEl('button', {
                    className:
                      'ui-tactile min-h-10 rounded-full px-3 text-[11px] tabular-nums cursor-pointer ' +
                      (active
                        ? 'border border-[#0F172A] bg-[#0F172A] font-bold text-white'
                        : 'border border-[#D6CFC2] bg-white font-semibold text-slate-700 hover:bg-[#FAF8F5]'),
                    attrs: { type: 'button' },
                    text: `${c.name} ×${c.priceIndex}`,
                    on: {
                      click: () => {
                        activeCityId = c.id;
                        render();
                      },
                    },
                  });
                }),
              ],
            }),
          ],
        }),
      ],
    });

    function buildPlaceCards(): HTMLElement[] {
      const qFiltered = allPlaces.filter((place) => {
        if (activeFilter !== 'semua' && place.type !== activeFilter) return false;
        if (place.cityId && activeCityId && place.cityId !== activeCityId) return false;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          return place.name.toLowerCase().includes(q) || place.address.toLowerCase().includes(q);
        }
        return true;
      });

      if (qFiltered.length === 0) {
        return [
          createEl('div', {
            className: 'md:col-span-2',
            children: [
              createEmptyState({
                title: 'Belum ada lokasi di filter ini',
                description:
                  'Data warung terus bertambah dari kontribusi anak kost. Coba ubah kota atau tambah info warung!',
                actionLabel: 'Tambah Info Warung',
                onAction: () => {
                  viewMode = 'form';
                  render();
                },
              }),
            ],
          }),
        ];
      }

      return qFiltered.map((place) => {
        const mapsUrl =
          place.lat !== null && place.lng !== null
            ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name} ${place.address}`)}`;

        return createEl('article', {
          className:
            'warm-card warm-card-interactive flex flex-col justify-between rounded-2xl p-4 sm:p-5',
          children: [
            createEl('div', {
              className: 'space-y-2.5',
              children: [
                createEl('div', {
                  className: 'flex items-start justify-between gap-2.5',
                  children: [
                    createEl('div', {
                      className: 'flex min-w-0 items-start gap-3',
                      children: [
                        createEl('span', {
                          className:
                            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-slate-900 bg-[#ECFDF5] text-emerald-700',
                          children: [createLucideIcon(Store, { size: 20 })],
                        }),
                        createEl('div', {
                          className: 'min-w-0',
                          children: [
                            createEl('div', {
                              className: 'flex flex-wrap items-center gap-1.5',
                              children: [
                                createBadge(COPY.placeTypeLabels[place.type], 'neutral'),
                                createBadge(COPY.badges.verifiedPlace, 'emerald'),
                              ],
                            }),
                            createEl('h3', {
                              className: 'mt-1.5 text-base font-extrabold text-slate-900',
                              text: place.name,
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                createEl('p', {
                  className: 'flex items-start gap-1.5 text-xs leading-relaxed text-slate-600',
                  children: [
                    createLucideIcon(MapPin, {
                      size: 14,
                      className: 'mt-0.5 shrink-0 text-slate-400',
                    }),
                    createEl('span', { text: place.address }),
                  ],
                }),
              ],
            }),
            createEl('div', {
              className:
                'mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E4DDD0] pt-3',
              children: [
                createEl('span', {
                  className:
                    'inline-flex items-center rounded-lg border border-[#E4DDD0] bg-[#FAF8F5] px-2.5 py-1 text-xs font-extrabold text-slate-900 tabular-nums',
                  text: place.priceRange,
                }),
                createEl('div', {
                  className: 'flex items-center gap-1.5',
                  children: [
                    createEl('button', {
                      className:
                        'ui-tactile inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#E4DDD0] bg-white px-3 text-xs font-bold text-slate-700 hover:border-slate-900 hover:bg-[#FAF8F5] cursor-pointer',
                      attrs: { type: 'button', title: 'Salin alamat' },
                      children: [createLucideIcon(Copy, { size: 13 }), 'Salin'],
                      on: {
                        click: async () => {
                          try {
                            await navigator.clipboard.writeText(`${place.name} — ${place.address}`);
                            showToast({ message: `Alamat ${place.name} disalin!` });
                          } catch {
                            showToast({ message: place.address });
                          }
                        },
                      },
                    }),
                    createEl('a', {
                      className:
                        'ui-tactile inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 text-xs font-bold text-emerald-800 hover:border-emerald-600 hover:bg-emerald-100',
                      attrs: { href: mapsUrl, target: '_blank', rel: 'noopener noreferrer' },
                      children: ['Buka Maps', createLucideIcon(ExternalLink, { size: 14 })],
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
      });
    }

    const indexNote = createEl('div', {
      className: 'flex items-center gap-2 text-xs text-slate-600',
      children: [
        createLucideIcon(Search, { size: 14, className: 'shrink-0 text-slate-400' }),
        createEl('span', {
          text: city
            ? `Menampilkan ${filtered.length} lokasi terverifikasi di ${city.name} (indeks harga ×${city.priceIndex}).`
            : `Menampilkan ${filtered.length} lokasi terverifikasi di semua kota.`,
        }),
      ],
    });

    const placesGrid = createEl('div', {
      id: 'places-grid-wrap',
      className: 'grid gap-4 md:grid-cols-2',
      children: buildPlaceCards(),
    });

    const contributeCta = createEl('section', {
      className:
        'sketch-card-amber flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#FEF3C7]/80 p-5 sm:flex-row sm:items-center',
      children: [
        createEl('div', {
          className: 'flex items-center gap-3',
          children: [
            createBuTiniAvatar(50),
            createEl('div', {
              children: [
                createEl('h3', {
                  className: 'text-sm font-extrabold text-slate-900',
                  text: 'Nemu warteg porsi barokah atau pasar murah dekat kostmu?',
                }),
                createEl('p', {
                  className: 'mt-0.5 text-xs text-slate-700',
                  text: 'Usulanmu masuk meja kurasi dulu biar tampil jujur dan terverifikasi buat semua anak kost.',
                }),
              ],
            }),
          ],
        }),
        createButton({
          label: 'Tambah Info Warung',
          variant: 'accent',
          icon: Plus,
          className: 'w-full sm:w-auto',
          onClick: () => {
            viewMode = 'form';
            render();
          },
        }),
      ],
    });

    return [controlRow, indexNote, placesGrid, contributeCta];
  }

  function renderFoodPricesTab(): HTMLElement[] {
    const tbody = createEl('tbody', { className: 'divide-y divide-[#E4DDD0]' });
    const mobileCardsWrap = createEl('div', { className: 'space-y-3 md:hidden' });
    const countLabel = createEl('p', {
      className: 'text-xs font-semibold text-slate-700 tabular-nums',
    });

    function closeModal(): void {
      replaceContent(modalMount, []);
      document.body.style.overflow = '';
    }

    function openPriceReportModal(item: FoodPriceItem): void {
      const priceField = createInputField({
        id: 'rep-price-idr',
        name: 'reportedPriceIdr',
        label: `Harga terbaru per ${item.unit} (Rp)`,
        type: 'number',
        value: String(item.priceIdr),
        prefix: 'Rp',
        min: 500,
        step: 500,
        required: true,
      });
      const marketField = createInputField({
        id: 'rep-market',
        name: 'marketSource',
        label: 'Nama pasar / warung pantauan',
        value: item.marketSource,
        placeholder: 'Contoh: Pasar Baru Indramayu',
        required: true,
      });
      const noteField = createInputField({
        id: 'rep-note',
        name: 'note',
        label: 'Catatan singkat',
        placeholder: 'Contoh: Naik Rp2.000 pagi ini di lapak sayur',
      });

      const impactEl = createEl('div', {
        className:
          'rounded-xl border border-emerald-200 bg-[#ECFDF5] p-3 text-xs leading-relaxed text-slate-800',
      });

      const updateImpact = (): void => {
        const nextPrice = Number(priceField.input.value);
        if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
          impactEl.textContent =
            'Masukkan harga valid untuk melihat simulasi dampak ke katalog menu.';
          return;
        }
        const preview = previewCommodityPriceImpact({
          menus: allMenus,
          commodity: item,
          newMarketPriceIdr: nextPrice,
        });
        if (preview.affectedMenuCount === 0) {
          impactEl.textContent =
            'Belum ada menu katalog yang tertaut langsung ke bahan ini — laporan tetap disimpan untuk verifikasi Admin.';
        } else if (nextPrice === item.priceIdr) {
          impactEl.textContent = `${preview.affectedMenuCount} menu memakai bahan ini (contoh: ${preview.sampleMenuNames.join(', ')}). Ubah angka untuk simulasi dampak harga.`;
        } else {
          const direction =
            preview.avgDeltaIdr > 0 ? 'naik' : preview.avgDeltaIdr < 0 ? 'turun' : 'tetap';
          impactEl.textContent = `Dampak bila disetujui Admin: ${preview.affectedMenuCount} menu otomatis terkalibrasi (rata-rata ${direction} ${formatRupiah(Math.abs(preview.avgDeltaIdr))}/porsi).`;
        }
      };
      priceField.input.addEventListener('input', updateImpact);
      updateImpact();

      const closeBtn = createEl('button', {
        className:
          'ui-tactile inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-[#E4DDD0] bg-white text-slate-700 hover:bg-[#F2EDE4] cursor-pointer',
        attrs: { type: 'button', 'aria-label': COPY.actions.close },
        children: [createLucideIcon(X, { size: 18 })],
        on: { click: closeModal },
      });

      const submitBtn = createButton({
        label: 'Kirim Laporan ke Admin',
        variant: 'primary',
        type: 'submit',
        icon: Megaphone,
        fullWidth: true,
      });

      const form = createEl('form', {
        className: 'space-y-3.5',
        attrs: { novalidate: '' },
        on: {
          submit: async (e) => {
            e.preventDefault();
            const reportedPriceIdr = Number(priceField.input.value);
            if (!Number.isFinite(reportedPriceIdr) || reportedPriceIdr <= 0) {
              priceField.setError('Masukkan harga pantauan yang valid (> Rp0).');
              triggerErrorShake(form);
              return;
            }
            submitBtn.setLoading(true, 'Mengirim laporan...');
            const res = await submitFoodPriceReport({
              foodPriceId: item.id,
              reportedPriceIdr,
              marketSource: marketField.input.value.trim() || item.marketSource,
              note: noteField.input.value.trim(),
            });
            submitBtn.setLoading(false);
            if (res.error) {
              showToast({ message: res.error });
              return;
            }
            closeModal();
            showToast({
              message: `Laporan harga ${item.commodity} (${formatRupiah(reportedPriceIdr)}) terkirim ke antrean Admin!`,
            });
          },
        },
        children: [priceField.wrapper, impactEl, marketField.wrapper, noteField.wrapper, submitBtn],
      });

      const sheet = createEl('div', {
        className:
          'anim-sheet-up modal-frame-outer max-h-[90vh] w-full max-w-md rounded-t-3xl sm:rounded-3xl',
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rep-modal-title' },
        children: [
          createEl('div', {
            className:
              'flex items-start justify-between gap-3 border-b border-[#E4DDD0] bg-[#FAF8F5] px-5 py-4',
            children: [
              createEl('div', {
                children: [
                  createEl('p', {
                    className: 'text-[11px] font-bold uppercase tracking-[0.06em] text-[#B45309]',
                    text: 'Crowdsourcing Harga Pasar',
                  }),
                  createEl('h2', {
                    id: 'rep-modal-title',
                    className: 'mt-0.5 text-lg font-extrabold text-slate-900',
                    text: `Lapor Harga: ${item.commodity}`,
                  }),
                  createEl('p', {
                    className: 'text-xs text-slate-600 tabular-nums',
                    text: `Patokan saat ini: ${formatRupiah(item.priceIdr)}/${item.unit}`,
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
          'anim-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4',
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
      priceField.input.focus();
    }

    function populateTable(): void {
      const q = foodSearch.trim().toLowerCase();
      const rows = foodPrices.filter((item) => {
        if (activeFoodCat !== 'semua' && item.category !== activeFoodCat) return false;
        if (q) {
          return (
            item.commodity.toLowerCase().includes(q) ||
            item.marketSource.toLowerCase().includes(q) ||
            item.referenceNote.toLowerCase().includes(q)
          );
        }
        return true;
      });

      countLabel.textContent = `${rows.length} dari ${foodPrices.length} komoditas pangan ditampilkan`;

      // Mobile Market Price Cards (< md)
      replaceContent(
        mobileCardsWrap,
        rows.length === 0
          ? [
              createEl('div', {
                className: 'warm-card rounded-2xl p-6 text-center text-xs text-slate-500',
                text: 'Tidak ada bahan pangan yang cocok dengan pencarianmu.',
              }),
            ]
          : rows.map((item) =>
              createEl('article', {
                className: 'warm-card rounded-2xl p-4',
                children: [
                  createEl('div', {
                    className: 'flex items-start justify-between gap-2',
                    children: [
                      createEl('h3', {
                        className: 'text-sm font-extrabold text-slate-900',
                        text: item.commodity,
                      }),
                      createBadge(CATEGORY_LABELS[item.category], 'neutral'),
                    ],
                  }),
                  createEl('div', {
                    className:
                      'mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] p-3',
                    children: [
                      createEl('div', {
                        children: [
                          createEl('p', {
                            className:
                              'text-[10px] font-bold uppercase tracking-[0.06em] text-slate-500',
                            text: 'Harga pasar',
                          }),
                          createEl('p', {
                            className: 'mt-0.5 text-sm font-bold text-slate-900 tabular-nums',
                            text: `${formatRupiah(item.priceIdr)}/${item.unit}`,
                          }),
                          createEl('p', {
                            className: 'mt-0.5 text-[11px] text-slate-500',
                            text: `Takaran: ${item.portionAmount}`,
                          }),
                        ],
                      }),
                      createEl('div', {
                        className: 'border-l border-[#E4DDD0] pl-2.5',
                        children: [
                          createEl('p', {
                            className:
                              'text-[10px] font-bold uppercase tracking-[0.06em] text-emerald-800',
                            text: 'Modal 1 Porsi Kost',
                          }),
                          createEl('p', {
                            className:
                              'mt-0.5 text-base font-extrabold text-emerald-800 tabular-nums',
                            text: formatRupiah(item.portionPriceIdr),
                          }),
                        ],
                      }),
                    ],
                  }),
                  createEl('div', {
                    className: 'mt-3 flex flex-wrap items-center justify-between gap-2.5 pt-1',
                    children: [
                      createEl('div', {
                        className: 'min-w-0 flex-1',
                        children: [
                          createEl('p', {
                            className: 'truncate text-xs font-semibold text-slate-800',
                            text: item.marketSource,
                          }),
                          createEl('p', {
                            className: 'truncate text-[11px] text-slate-500',
                            text: item.referenceNote,
                          }),
                        ],
                      }),
                      createEl('button', {
                        className:
                          'ui-tactile inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-amber-300 bg-[#FEF3C7] px-3.5 text-xs font-bold text-[#B45309] hover:bg-amber-200/70 cursor-pointer',
                        attrs: {
                          type: 'button',
                          title: `Laporkan perubahan harga ${item.commodity}`,
                        },
                        children: [createLucideIcon(Megaphone, { size: 13 }), 'Lapor Harga'],
                        on: { click: () => openPriceReportModal(item) },
                      }),
                    ],
                  }),
                ],
              }),
            ),
      );

      // Desktop 6-column Editorial Price Ledger (>= md)
      replaceContent(
        tbody,
        rows.length === 0
          ? [
              createEl('tr', {
                children: [
                  createEl('td', {
                    className: 'px-4 py-8 text-center text-xs text-slate-500',
                    attrs: { colspan: 6 },
                    text: 'Tidak ada bahan pangan yang cocok dengan pencarianmu.',
                  }),
                ],
              }),
            ]
          : rows.map((item) =>
              createEl('tr', {
                className: 'transition-colors hover:bg-[#FAF8F5]',
                children: [
                  createEl('td', {
                    className: 'px-4 py-3.5',
                    children: [
                      createEl('p', {
                        className: 'text-xs font-bold text-slate-900',
                        text: item.commodity,
                      }),
                      createEl('p', {
                        className: 'text-[11px] text-slate-500',
                        text: CATEGORY_LABELS[item.category],
                      }),
                    ],
                  }),
                  createEl('td', {
                    className:
                      'px-4 py-3.5 text-right text-xs font-bold text-slate-900 tabular-nums',
                    text: `${formatRupiah(item.priceIdr)}/${item.unit}`,
                  }),
                  createEl('td', {
                    className: 'px-4 py-3.5 text-xs text-slate-700',
                    text: item.portionAmount,
                  }),
                  createEl('td', {
                    className:
                      'px-4 py-3.5 text-right text-xs font-extrabold text-emerald-800 tabular-nums',
                    text: formatRupiah(item.portionPriceIdr),
                  }),
                  createEl('td', {
                    className: 'px-4 py-3.5 text-[11px] text-slate-600',
                    children: [
                      createEl('p', {
                        className: 'font-semibold text-slate-800',
                        text: item.marketSource,
                      }),
                      createEl('p', { className: 'text-slate-500', text: item.referenceNote }),
                    ],
                  }),
                  createEl('td', {
                    className: 'px-4 py-3.5 text-right',
                    children: [
                      createEl('button', {
                        className:
                          'ui-tactile inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-amber-300 bg-[#FEF3C7] px-3 text-[11px] font-bold text-[#B45309] hover:bg-amber-200/70 cursor-pointer',
                        attrs: {
                          type: 'button',
                          title: `Laporkan perubahan harga ${item.commodity}`,
                        },
                        children: [createLucideIcon(Megaphone, { size: 12 }), 'Lapor Harga'],
                        on: { click: () => openPriceReportModal(item) },
                      }),
                    ],
                  }),
                ],
              }),
            ),
      );
    }

    const searchField = createInputField({
      id: 'food-price-search',
      name: 'foodSearch',
      label: 'Cari komoditas bahan pangan',
      type: 'search',
      value: foodSearch,
      placeholder: 'Contoh: beras, telur, ayam, minyak...',
      onInput: (val) => {
        foodSearch = val;
        populateTable();
      },
    });

    const catRow = createEl('div', { className: 'flex flex-wrap gap-1.5' });
    function renderCatPills(): void {
      replaceContent(
        catRow,
        (['semua', 'pokok', 'protein', 'sayur', 'bumbu'] as const).map((cat) => {
          const active = activeFoodCat === cat;
          return createEl('button', {
            className:
              'ui-tactile min-h-10 rounded-full px-3.5 text-xs cursor-pointer ' +
              (active
                ? 'border-[1.5px] border-emerald-700 bg-[#ECFDF5] font-bold text-emerald-800'
                : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:border-slate-900 hover:bg-[#FAF8F5]'),
            attrs: { type: 'button', 'aria-pressed': String(active) },
            text: CATEGORY_LABELS[cat],
            on: {
              click: () => {
                activeFoodCat = cat;
                renderCatPills();
                populateTable();
              },
            },
          });
        }),
      );
    }

    renderCatPills();
    populateTable();

    return [
      createEl('section', {
        className: 'rounded-2xl border border-[#E4DDD0] bg-[#F2EDE4] p-4',
        children: [
          createEl('div', {
            className: 'flex flex-wrap items-end justify-between gap-4',
            children: [
              createEl('div', { className: 'w-full max-w-sm', children: [searchField.wrapper] }),
              catRow,
            ],
          }),
          createEl('div', {
            className: 'mt-3 flex flex-wrap items-center justify-between gap-2',
            children: [
              countLabel,
              createEl('p', {
                className: 'text-[11px] text-slate-600',
                text: 'Sumber: pantauan pasar Kec. Terisi, Kertasemaya, Krangkeng & estimasi lokal Indramayu 2025–2026.',
              }),
            ],
          }),
        ],
      }),
      mobileCardsWrap,
      createEl('section', {
        className: 'warm-card hidden overflow-hidden rounded-2xl md:block',
        children: [
          createEl('div', {
            className: 'overflow-x-auto',
            children: [
              createEl('table', {
                className: 'w-full text-left',
                children: [
                  createEl('thead', {
                    className:
                      'border-b border-[#E4DDD0] bg-[#FAF8F5] text-[11px] font-bold uppercase tracking-[0.06em] text-slate-500',
                    children: [
                      createEl('tr', {
                        children: [
                          createEl('th', { className: 'px-4 py-3', text: 'Komoditas' }),
                          createEl('th', {
                            className: 'px-4 py-3 text-right',
                            text: 'Harga pasar',
                          }),
                          createEl('th', { className: 'px-4 py-3', text: 'Takaran 1 porsi' }),
                          createEl('th', {
                            className: 'px-4 py-3 text-right',
                            text: 'Modal / porsi',
                          }),
                          createEl('th', { className: 'px-4 py-3', text: 'Sumber & catatan' }),
                          createEl('th', { className: 'px-4 py-3 text-right', text: 'Aksi' }),
                        ],
                      }),
                    ],
                  }),
                  tbody,
                ],
              }),
            ],
          }),
        ],
      }),
    ];
  }

  function renderForm(): HTMLElement {
    let type: PlaceType = 'warung';
    const nameField = createInputField({
      id: 'contrib-name',
      name: 'name',
      label: 'Nama warung / pasar',
      placeholder: 'Contoh: Warteg Bu Tini',
      required: true,
    });
    const addressField = createInputField({
      id: 'contrib-address',
      name: 'address',
      label: 'Alamat singkat / patokan',
      placeholder: 'Contoh: Gang Mangga No. 5, Lohbener',
      required: true,
    });
    const priceField = createInputField({
      id: 'contrib-price',
      name: 'priceRange',
      label: 'Kisaran harga per porsi',
      placeholder: 'Contoh: Rp8.000–Rp12.000/porsi',
      required: true,
    });

    const notesCounter = createEl('span', {
      className: 'text-xs text-slate-500 tabular-nums',
      text: '0/140',
    });
    const notesTextarea = createEl('textarea', {
      id: 'contrib-notes',
      className:
        'mt-1.5 w-full rounded-xl border-[1.5px] border-[#D6CFC2] bg-white p-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none',
      attrs: {
        rows: 3,
        maxlength: 140,
        placeholder: 'Contoh: porsi nasi banyak, sayur selalu segar...',
      },
      on: {
        input: () => {
          notesCounter.textContent = `${notesTextarea.value.length}/140`;
        },
      },
    });

    const typeChips = createEl('div', { className: 'flex flex-wrap gap-2' });
    function renderTypeChips(): void {
      replaceContent(
        typeChips,
        (['warung', 'pasar', 'toko'] as const).map((t) =>
          createEl('button', {
            className:
              'ui-tactile min-h-11 rounded-full px-3.5 text-xs cursor-pointer ' +
              (type === t
                ? 'border-[1.5px] border-emerald-700 bg-[#ECFDF5] font-bold text-emerald-800'
                : 'border border-[#D6CFC2] bg-white font-medium text-slate-700 hover:bg-[#FAF8F5]'),
            attrs: { type: 'button' },
            text: COPY.placeTypeLabels[t],
            on: {
              click: () => {
                type = t;
                renderTypeChips();
              },
            },
          }),
        ),
      );
    }
    renderTypeChips();

    const submitBtn = createButton({
      label: 'Kirim Info Warung',
      variant: 'primary',
      type: 'submit',
      fullWidth: true,
    });

    const form = createEl('form', {
      className: 'warm-card mx-auto max-w-xl space-y-4 rounded-2xl p-5 sm:p-6',
      attrs: { novalidate: '' },
      on: {
        submit: async (e) => {
          e.preventDefault();
          nameField.setError(null);
          addressField.setError(null);
          priceField.setError(null);

          const name = nameField.input.value.trim();
          const address = addressField.input.value.trim();
          const priceRange = priceField.input.value.trim();

          if (!name) {
            nameField.setError('Nama tempat wajib diisi.');
            triggerErrorShake(form);
            return;
          }
          if (!address) {
            addressField.setError('Alamat patokan wajib diisi.');
            triggerErrorShake(form);
            return;
          }
          if (!priceRange) {
            priceField.setError('Kisaran harga wajib diisi.');
            triggerErrorShake(form);
            return;
          }

          submitBtn.setLoading(true, 'Mengirim...');
          const res = await submitPlace({
            cityId: activeCityId,
            name,
            type,
            address,
            priceRange,
          });
          submitBtn.setLoading(false);

          if (res.error) {
            showToast({ message: res.error });
            return;
          }

          submittedPlaceName = name;
          viewMode = 'submitted';
          render();
        },
      },
      children: [
        createEl('div', {
          className: 'flex items-center justify-between',
          children: [
            createEl('h2', {
              className: 'text-lg font-extrabold text-slate-900',
              text: 'Tambah Info Warung',
            }),
            createButton({
              label: 'Batal',
              variant: 'ghost',
              onClick: async () => {
                const hasTyped = Boolean(
                  nameField.input.value.trim() ||
                  addressField.input.value.trim() ||
                  priceField.input.value.trim() ||
                  notesTextarea.value.trim(),
                );
                if (hasTyped) {
                  const ok = await showConfirmDialog({
                    title: 'Batalkan pengisian form?',
                    description:
                      'Data warung yang sudah kamu ketik belum terkirim dan akan hilang.',
                    confirmLabel: 'Ya, batalkan',
                    cancelLabel: 'Lanjut isi',
                    variant: 'danger',
                  });
                  if (!ok) return;
                }
                viewMode = 'list';
                render();
              },
            }),
          ],
        }),
        nameField.wrapper,
        createEl('div', {
          children: [
            createEl('p', {
              className: 'mb-1.5 text-sm font-semibold text-slate-900',
              text: 'Kategori',
            }),
            typeChips,
          ],
        }),
        addressField.wrapper,
        priceField.wrapper,
        createEl('div', {
          children: [
            createEl('div', {
              className: 'flex items-center justify-between',
              children: [
                createEl('label', {
                  className: 'text-sm font-semibold text-slate-900',
                  attrs: { for: 'contrib-notes' },
                  text: 'Catatan (opsional)',
                }),
                notesCounter,
              ],
            }),
            notesTextarea,
          ],
        }),
        submitBtn,
      ],
    });

    return form;
  }

  function renderSubmitted(): HTMLElement {
    return createEl('section', {
      className: 'sketch-card-emerald mx-auto max-w-lg rounded-3xl bg-white p-6 text-center',
      children: [
        createEl('div', {
          className: 'flex justify-center',
          children: [createSiNasiIllustration(92)],
        }),
        createEl('h2', {
          className: 'mt-3 text-2xl font-extrabold text-slate-900',
          text: 'Makasih infonya!',
        }),
        createEl('p', {
          className: 'mt-1.5 text-xs leading-relaxed text-slate-600',
          text: `Info “${submittedPlaceName}” sudah masuk antrean verifikasi (status: pending) sebelum tampil di direktori publik.`,
        }),
        createEl('div', {
          className:
            'mt-4 flex items-center gap-3 rounded-2xl border border-[#E4DDD0] bg-[#FEF3C7]/75 p-3.5 text-left',
          children: [
            createBuTiniAvatar(46),
            createEl('div', {
              children: [
                createEl('p', {
                  className: 'text-xs font-bold text-[#B45309]',
                  text: COPY.characters.buTini.name,
                }),
                createEl('p', {
                  className: 'text-xs text-slate-700',
                  text: `“${COPY.characters.buTini.thanksContribution}”`,
                }),
              ],
            }),
          ],
        }),
        createEl('div', {
          className:
            'mt-4 space-y-2 rounded-2xl border border-[#E4DDD0] bg-[#FAF8F5] p-3.5 text-left text-xs',
          children: [
            createEl('div', {
              className: 'flex items-center gap-2 font-bold text-emerald-700',
              children: [createLucideIcon(Check, { size: 15 }), '1. Terkirim ke antrean moderasi'],
            }),
            createEl('div', {
              className: 'flex items-center gap-2 font-semibold text-[#B45309]',
              children: [
                createLucideIcon(MapPin, { size: 15 }),
                '2. Menunggu tinjauan Admin Verifikator',
              ],
            }),
            createEl('div', {
              className: 'flex items-center gap-2 text-slate-500',
              children: [
                createLucideIcon(Store, { size: 15 }),
                '3. Tampil publik berstatus Terverifikasi',
              ],
            }),
          ],
        }),
        createEl('div', {
          className: 'mt-5 grid gap-2.5 sm:grid-cols-2',
          children: [
            createButton({
              label: 'Kembali ke Lokasi',
              variant: 'secondary',
              fullWidth: true,
              onClick: () => {
                viewMode = 'list';
                render();
              },
            }),
            createEl('a', {
              className:
                'sketch-press inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-4 text-sm font-bold text-white hover:bg-emerald-800',
              attrs: { href: './admin.html' },
              children: ['Tinjau di Panel Admin', createLucideIcon(ArrowRight, { size: 15 })],
            }),
          ],
        }),
      ],
    });
  }

  function render(): void {
    const bodyNodes: HTMLElement[] = [renderTopTabBar()];
    if (viewMode === 'form') {
      bodyNodes.push(renderForm());
    } else if (viewMode === 'submitted') {
      bodyNodes.push(renderSubmitted());
    } else if (activeTab === 'prices') {
      bodyNodes.push(...renderFoodPricesTab());
    } else {
      bodyNodes.push(...renderPlacesList());
    }
    replaceContent(container, bodyNodes);
  }

  render();
  replaceContent(root, [
    createAppShell({
      activeTab: 'lokasi',
      title: 'Lokasi & Harga Pangan',
      subtitle: 'Radar warteg jujur dekat kampus & patokan harga pasar nyata (acuan Indramayu)',
      content: container,
    }),
    modalMount,
  ]);
}

void initPage();
