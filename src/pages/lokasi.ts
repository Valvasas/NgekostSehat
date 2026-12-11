import '../styles/main.css';
import { Check, ExternalLink, MapPin, Plus, Search, Store } from 'lucide';
import { fetchCities } from '../api/menus';
import { fetchApprovedPlaces, submitPlace } from '../api/places';
import {
  createAppHeader,
  createBadge,
  createBottomNav,
  createBuTiniAvatar,
  createButton,
  createEmptyState,
  createInputField,
  createSiNasiIllustration,
  createSkeletonList,
  showToast,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import type { City, Place, PlaceType } from '../types/domain';

const root = document.getElementById('app');

async function initPage(): Promise<void> {
  if (!root) return;

  const header = createAppHeader({ title: 'Lokasi Warung & Pasar' });
  replaceContent(root, [
    header,
    createEl('div', {
      className: 'mx-auto max-w-md px-4 py-6',
      children: [createSkeletonList(3, 'Memuat lokasi warung terdekat')],
    }),
    createBottomNav('lokasi'),
  ]);

  const [citiesRes, placesRes] = await Promise.all([fetchCities(), fetchApprovedPlaces()]);
  const cities: City[] = citiesRes.data ?? [];
  const allPlaces: Place[] = placesRes.data ?? [];

  let activeCityId = cities.find((c) => c.name === 'Indramayu')?.id ?? cities[0]?.id ?? '';
  let activeFilter: 'semua' | PlaceType = 'semua';
  let searchQuery = '';
  let viewMode: 'list' | 'form' | 'submitted' = 'list';
  let submittedPlaceName = '';

  const container = createEl('div', {
    className: 'mx-auto max-w-md space-y-4 px-4 pt-4 pb-24',
  });

  function renderList(): void {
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

    const searchField = createInputField({
      id: 'place-search',
      name: 'search',
      label: 'Cari warung atau pasar',
      type: 'search',
      value: searchQuery,
      placeholder: 'Cari warteg, pasar, atau jalan...',
      onInput: (val) => {
        searchQuery = val;
        renderList();
      },
    });

    const filterChips = createEl('div', {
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
          className: active
            ? 'inline-flex min-h-11 items-center gap-1 rounded-full border-[1.5px] border-emerald-600 bg-emerald-50 px-3.5 text-xs font-bold text-emerald-700'
            : 'inline-flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700',
          attrs: { type: 'button', 'aria-pressed': String(active) },
          children: [active ? createLucideIcon(Check, { size: 14 }) : null, item.label],
          on: {
            click: () => {
              activeFilter = item.key;
              renderList();
            },
          },
        });
      }),
    });

    const cityBanner = createEl('section', {
      className: 'rounded-2xl border border-emerald-200 bg-emerald-50 p-4',
      children: [
        createEl('p', {
          className: 'text-xs font-bold text-emerald-900',
          text: 'Indeks harga kota',
        }),
        createEl('p', {
          className: 'mt-1 text-xs leading-relaxed text-emerald-800',
          text: `Harga menu = harga dasar × indeks kota (${city ? `${city.name} ×${city.priceIndex}` : 'Indramayu ×1,0'}).`,
        }),
        createEl('div', {
          className: 'mt-2.5 flex flex-wrap gap-1.5',
          children: cities.map((c) => {
            const active = c.id === activeCityId;
            return createEl('button', {
              className: active
                ? 'min-h-11 rounded-full border-[1.5px] border-emerald-700 bg-white px-3 text-xs font-bold text-emerald-800'
                : 'min-h-11 rounded-full border border-emerald-200 bg-white/70 px-3 text-xs font-medium text-slate-700',
              attrs: { type: 'button' },
              text: `${c.name} ×${c.priceIndex}`,
              on: {
                click: () => {
                  activeCityId = c.id;
                  renderList();
                },
              },
            });
          }),
        }),
      ],
    });

    const placeCards =
      filtered.length === 0
        ? [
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
          ]
        : filtered.map((place) => {
            const mapsUrl =
              place.lat !== null && place.lng !== null
                ? `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`
                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name} ${place.address}`)}`;

            return createEl('article', {
              className: 'rounded-2xl border border-slate-200 bg-white p-4',
              children: [
                createEl('div', {
                  className: 'flex items-start justify-between gap-3',
                  children: [
                    createEl('div', {
                      className: 'flex items-start gap-3',
                      children: [
                        createEl('span', {
                          className:
                            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-slate-900 bg-emerald-50 text-emerald-700',
                          children: [createLucideIcon(Store, { size: 20 })],
                        }),
                        createEl('div', {
                          children: [
                            createEl('h3', {
                              className: 'text-sm font-bold text-slate-900',
                              text: place.name,
                            }),
                            createEl('p', {
                              className: 'mt-0.5 text-xs text-slate-600',
                              text: `${COPY.placeTypeLabels[place.type]} · ${place.address}`,
                            }),
                          ],
                        }),
                      ],
                    }),
                    createBadge(COPY.badges.verifiedPlace, 'emerald'),
                  ],
                }),
                createEl('div', {
                  className:
                    'mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs',
                  children: [
                    createEl('span', {
                      className: 'font-semibold text-slate-700',
                      text: place.priceRange,
                    }),
                    createEl('a', {
                      className:
                        'inline-flex min-h-11 items-center gap-1 font-bold text-emerald-700 hover:underline',
                      attrs: { href: mapsUrl, target: '_blank', rel: 'noopener noreferrer' },
                      children: ['Buka Maps', createLucideIcon(ExternalLink, { size: 14 })],
                    }),
                  ],
                }),
              ],
            });
          });

    const contributeCta = createEl('section', {
      className: 'sketch-card-amber rounded-2xl bg-amber-50 p-4',
      children: [
        createEl('div', {
          className: 'flex items-center gap-3',
          children: [
            createBuTiniAvatar(48),
            createEl('div', {
              children: [
                createEl('h3', {
                  className: 'text-sm font-extrabold text-slate-900',
                  text: 'Tahu warung murah lain?',
                }),
                createEl('p', {
                  className: 'text-xs text-slate-700',
                  text: 'Usulanmu masuk antrean cek tim (`pending`) sebelum tampil terverifikasi.',
                }),
              ],
            }),
          ],
        }),
        createButton({
          label: 'Tambah Info Warung',
          variant: 'accent',
          icon: Plus,
          fullWidth: true,
          className: 'mt-3',
          onClick: () => {
            viewMode = 'form';
            render();
          },
        }),
      ],
    });

    replaceContent(container, [
      createEl('div', {
        className: 'flex items-center gap-2',
        children: [
          createLucideIcon(Search, { size: 16, className: 'text-slate-500' }),
          createEl('span', {
            className: 'text-xs font-bold text-slate-700',
            text: 'Direktori Ramah Anak Kost',
          }),
        ],
      }),
      searchField.wrapper,
      filterChips,
      cityBanner,
      ...placeCards,
      contributeCta,
    ]);
  }

  function renderForm(): void {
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
        'mt-1.5 w-full rounded-xl border-[1.5px] border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none',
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
              type === t
                ? 'min-h-11 rounded-full border-[1.5px] border-emerald-600 bg-emerald-50 px-3.5 text-xs font-bold text-emerald-700'
                : 'min-h-11 rounded-full border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700',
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
      className: 'space-y-4 rounded-2xl border border-slate-200 bg-white p-5',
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
            return;
          }
          if (!address) {
            addressField.setError('Alamat patokan wajib diisi.');
            return;
          }
          if (!priceRange) {
            priceField.setError('Kisaran harga wajib diisi.');
            return;
          }

          submitBtn.disabled = true;
          const res = await submitPlace({
            cityId: activeCityId,
            name,
            type,
            address,
            priceRange,
          });
          submitBtn.disabled = false;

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
              onClick: () => {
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

    replaceContent(container, [form]);
  }

  function renderSubmitted(): void {
    const card = createEl('section', {
      className: 'sketch-card-emerald rounded-3xl bg-white p-6 text-center',
      children: [
        createEl('div', {
          className: 'flex justify-center',
          children: [createSiNasiIllustration(96)],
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
            'mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-amber-50 p-3.5 text-left',
          children: [
            createBuTiniAvatar(46),
            createEl('div', {
              children: [
                createEl('p', {
                  className: 'text-xs font-bold text-amber-900',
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
            'mt-4 space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left text-xs',
          children: [
            createEl('div', {
              className: 'flex items-center gap-2 font-bold text-emerald-700',
              children: [createLucideIcon(Check, { size: 15 }), '1. Terkirim ke antrean moderasi'],
            }),
            createEl('div', {
              className: 'flex items-center gap-2 font-semibold text-amber-700',
              children: [createLucideIcon(MapPin, { size: 15 }), '2. Dicek oleh tim NgekosSehat'],
            }),
            createEl('div', {
              className: 'flex items-center gap-2 text-slate-500',
              children: [
                createLucideIcon(Store, { size: 15 }),
                '3. Tampil berstatus Terverifikasi',
              ],
            }),
          ],
        }),
        createButton({
          label: 'Kembali ke Lokasi',
          variant: 'primary',
          fullWidth: true,
          className: 'mt-5',
          onClick: () => {
            viewMode = 'list';
            render();
          },
        }),
      ],
    });

    replaceContent(container, [card]);
  }

  function render(): void {
    if (viewMode === 'form') renderForm();
    else if (viewMode === 'submitted') renderSubmitted();
    else renderList();
  }

  render();
  replaceContent(root, [header, container, createBottomNav('lokasi')]);
}

void initPage();
