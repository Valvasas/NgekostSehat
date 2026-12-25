import { BadgeCheck, Check, Flame, MapPin, Moon, Sparkles, Sun, Sunrise, Utensils } from 'lucide';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import type { IsiPiringkuScore } from '../types/domain';
import { createBadge } from './badge';

/**
 * Menambahkan efek tilt 3D spatial halus (±maxDeg) berbasis pointer.
 * Otomatis dinonaktifkan pada perangkat sentuh murni atau saat `prefers-reduced-motion: reduce`.
 */
export function attach3DTilt(el: HTMLElement, maxDeg = 5.5): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia?.('(pointer: coarse)').matches) return;

  el.classList.add('card-3d');

  el.addEventListener('pointermove', (e: PointerEvent) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * maxDeg * 2).toFixed(2);
    const ry = (px * maxDeg * 2).toFixed(2);
    el.style.setProperty('--rx', `${rx}deg`);
    el.style.setProperty('--ry', `${ry}deg`);
  });

  el.addEventListener('pointerleave', () => {
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  });
}

interface HeroTraySlot {
  key: 'sarapan' | 'siang' | 'malam';
  shortLabel: string;
  pctLabel: string;
  name: string;
  price: string;
  kcal: string;
  protein: string;
  mode: string;
  photo: string;
  note: string;
  icon: typeof Sunrise;
}

const HERO_TRAY_SLOTS: HeroTraySlot[] = [
  {
    key: 'sarapan',
    shortLabel: 'Pagi',
    pctLabel: '25%',
    name: 'Nasi Telur Dadar + Tumis Kangkung',
    price: 'Rp6.000',
    kcal: '520 kkal',
    protein: '18 g protein',
    mode: 'Masak 8 mnt',
    photo: './photos/nasi-telur.webp',
    note: 'Modal telur 1 butir + kangkung setengah ikat',
    icon: Sunrise,
  },
  {
    key: 'siang',
    shortLabel: 'Siang',
    pctLabel: '40%',
    name: 'Nasi Warteg: Tongkol Balado + Sayur Asem',
    price: 'Rp9.500',
    kcal: '780 kkal',
    protein: '28 g protein',
    mode: 'Beli jadi',
    photo: './photos/ikan-lauk.webp',
    note: 'Patokan Warteg Bu Tini dekat kampus',
    icon: Sun,
  },
  {
    key: 'malam',
    shortLabel: 'Malam',
    pctLabel: '35%',
    name: 'Tahu Bacem + Tumis Bayam & Nasi Hangat',
    price: 'Rp8.500',
    kcal: '680 kkal',
    protein: '21 g protein',
    mode: 'Bisa Rice Cooker',
    photo: './photos/sayur-tumis.webp',
    note: 'Ringan di lambung, protein nabati mantap',
    icon: Moon,
  },
];

/**
 * Panggung Hero 3D Spatial: "Nampan Meja Kost & Struk Pasar Indramayu".
 * Menggabungkan piring keramik 3D berisi foto makanan nyata + struk pasar perforasi melayang
 * + pemilih slot interaktif (Pagi 25%, Siang 40%, Malam 35%) tanpa satu pun ilustrasi AI slop.
 */
export function createHero3DKostTray(): HTMLElement {
  let activeKey: HeroTraySlot['key'] = 'siang';

  const stageOuter = createEl('div', {
    className: 'perspective-stage anim-hero-2 relative w-full',
  });

  const trayCard = createEl('div', {
    className:
      'relative rounded-3xl border-[1.5px] border-slate-900 bg-[#F2EDE4] p-4 shadow-[5px_5px_0_0_#0F172A] sm:p-5',
  });

  // Bar atas: Judul tulisan tangan + chip budget aktif
  const topBar = createEl('div', {
    className: 'flex flex-wrap items-center justify-between gap-2',
    children: [
      createEl('div', {
        className: 'flex items-center gap-2',
        children: [
          createEl('span', {
            className: 'font-hand text-2xl leading-none font-bold text-emerald-800 sm:text-3xl',
            text: '“Udah makan bener belum?”',
          }),
        ],
      }),
      createEl('span', {
        className:
          'inline-flex items-center gap-1 rounded-full border border-emerald-700/30 bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold text-emerald-900 tabular-nums',
        children: [createLucideIcon(BadgeCheck, { size: 13 }), 'Rp24rb · 3 piring'],
      }),
    ],
  });

  // Pemilih slot interaktif (Pagi 25% / Siang 40% / Malam 35%)
  const slotTabsWrap = createEl('div', {
    className:
      'mt-3.5 grid grid-cols-3 gap-1.5 rounded-2xl border border-[#D6CFC2] bg-[#FAF8F5] p-1',
    attrs: { role: 'tablist', 'aria-label': 'Pratinjau 3 piring harian' },
  });

  // Area Piring Keramik 3D + Foto Makanan Nyata
  const plateImgEl = document.createElement('img');
  plateImgEl.className = 'h-full w-full object-cover transition-transform duration-200';
  plateImgEl.loading = 'eager';
  plateImgEl.decoding = 'async';

  const plateSlotBadge = createEl('span', {
    className:
      'layer-3d-pop absolute -top-2.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 whitespace-nowrap rounded-full border-[1.5px] border-slate-900 bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-900 shadow-[2px_2px_0_0_#0F172A] tabular-nums',
  });

  const plateMacroPill = createEl('span', {
    className:
      'layer-3d-pop absolute -bottom-2.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] border-slate-900 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-900 shadow-[2px_2px_0_0_#0F172A] tabular-nums',
  });

  const activeNameEl = createEl('p', {
    className: 'mt-3 text-center text-sm font-extrabold leading-snug text-slate-900',
  });
  const activeNoteEl = createEl('p', {
    className: 'mt-0.5 text-center text-[11px] font-medium text-slate-600',
  });

  const ceramicPlateStage = createEl('div', {
    className:
      'flex flex-col items-center justify-center rounded-2xl border border-[#E4DDD0] bg-white px-4 pt-5 pb-4',
    children: [
      createEl('div', {
        className: 'relative mx-auto flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40',
        children: [
          // Piring keramik 3D berlapis
          createEl('div', {
            className:
              'plate-ceramic-ring relative flex h-full w-full items-center justify-center rounded-full bg-[#FAF8F5] p-2.5',
            children: [
              createEl('div', {
                className:
                  'h-full w-full overflow-hidden rounded-full border border-[#D6CFC2] bg-slate-100',
                children: [plateImgEl],
              }),
            ],
          }),
          plateSlotBadge,
          plateMacroPill,
        ],
      }),
      activeNameEl,
      activeNoteEl,
    ],
  });

  // Struk Pasar Perforasi Melayang (Thermal Receipt)
  const receiptRowsWrap = createEl('div', { className: 'space-y-2' });

  const receiptCard = createEl('div', {
    className:
      'layer-3d-pop relative overflow-hidden rounded-2xl border-[1.5px] border-slate-900 bg-white shadow-[3px_3px_0_0_#0F172A]',
    children: [
      createEl('div', {
        className: 'flex items-center justify-between bg-slate-900 px-3.5 py-2 text-white',
        children: [
          createEl('span', {
            className: 'text-[10px] font-extrabold uppercase tracking-[0.1em] text-emerald-300',
            text: 'STRUK PASAR INDRAMAYU',
          }),
          createEl('span', {
            className: 'text-[10px] font-bold text-amber-400 tabular-nums',
            text: '1.980 kkal',
          }),
        ],
      }),
      createEl('div', {
        className: 'p-3.5',
        children: [
          receiptRowsWrap,
          createEl('div', { className: 'dashed-receipt-rule my-2.5' }),
          createEl('div', {
            className:
              'flex items-center justify-between text-xs font-extrabold text-slate-900 tabular-nums',
            children: [
              createEl('span', { text: 'Total 3× Makan' }),
              createEl('span', { text: 'Rp24.000' }),
            ],
          }),
          createEl('div', {
            className:
              'mt-2 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-900 tabular-nums',
            children: [
              createEl('span', {
                className: 'inline-flex items-center gap-1',
                children: [
                  createLucideIcon(Sparkles, { size: 12, className: 'text-emerald-700' }),
                  'Sisa parkir',
                ],
              }),
              createEl('span', { text: '+Rp1.000' }),
            ],
          }),
        ],
      }),
      createEl('div', { className: 'receipt-perforation-oat -mb-px' }),
    ],
  });

  function renderInteractiveState(): void {
    const active = HERO_TRAY_SLOTS.find((s) => s.key === activeKey) ?? HERO_TRAY_SLOTS[1]!;

    // Update tabs
    replaceContent(
      slotTabsWrap,
      HERO_TRAY_SLOTS.map((slot) => {
        const isSelected = slot.key === activeKey;
        return createEl('button', {
          className:
            'ui-tactile flex min-h-10 items-center justify-center gap-1 rounded-xl px-1.5 text-[11px] font-bold cursor-pointer tabular-nums sm:gap-1.5 sm:px-2 sm:text-xs ' +
            (isSelected
              ? 'border border-slate-900 bg-slate-900 text-white shadow-[1px_2px_0_0_#059669]'
              : 'text-slate-700 hover:bg-[#F2EDE4]'),
          attrs: {
            type: 'button',
            role: 'tab',
            'aria-selected': String(isSelected),
          },
          children: [
            createLucideIcon(slot.icon, {
              size: 13,
              className: isSelected ? 'text-amber-400' : 'text-emerald-700',
            }),
            `${slot.shortLabel} ${slot.pctLabel}`,
          ],
          on: {
            click: () => {
              activeKey = slot.key;
              renderInteractiveState();
            },
          },
        });
      }),
    );

    // Update 3D plate
    plateImgEl.src = active.photo;
    plateImgEl.alt = active.name;
    replaceContent(plateSlotBadge, [
      createLucideIcon(active.icon, { size: 12 }),
      `${active.shortLabel} · ${active.price}`,
    ]);
    replaceContent(plateMacroPill, [
      createLucideIcon(Flame, { size: 12, className: 'text-emerald-700' }),
      `${active.kcal} · ${active.protein}`,
    ]);
    activeNameEl.textContent = active.name;
    activeNoteEl.textContent = `${active.mode} — ${active.note}`;

    // Update receipt rows
    replaceContent(
      receiptRowsWrap,
      HERO_TRAY_SLOTS.map((slot) => {
        const isSelected = slot.key === activeKey;
        return createEl('button', {
          className:
            'ui-tactile flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs cursor-pointer ' +
            (isSelected ? 'bg-emerald-50 ring-1 ring-emerald-500/40' : 'hover:bg-[#FAF8F5]'),
          attrs: { type: 'button' },
          children: [
            createEl('div', {
              className: 'min-w-0',
              children: [
                createEl('p', {
                  className:
                    'text-[10px] font-bold uppercase tracking-[0.06em] ' +
                    (isSelected ? 'text-emerald-800' : 'text-slate-500'),
                  text: `${slot.shortLabel} (${slot.pctLabel})`,
                }),
                createEl('p', {
                  className: 'truncate font-bold text-slate-900',
                  text: slot.name,
                }),
              ],
            }),
            createEl('span', {
              className:
                'shrink-0 font-extrabold tabular-nums ' +
                (isSelected ? 'text-emerald-800' : 'text-slate-800'),
              text: slot.price,
            }),
          ],
          on: {
            click: () => {
              activeKey = slot.key;
              renderInteractiveState();
            },
          },
        });
      }),
    );
  }

  renderInteractiveState();

  const bodyGrid = createEl('div', {
    className: 'mt-3.5 grid items-center gap-3.5 sm:grid-cols-12',
    children: [
      createEl('div', { className: 'sm:col-span-6', children: [ceramicPlateStage] }),
      createEl('div', { className: 'sm:col-span-6', children: [receiptCard] }),
    ],
  });

  trayCard.append(topBar, slotTabsWrap, bodyGrid);
  attach3DTilt(trayCard, 4.5);
  stageOuter.appendChild(trayCard);
  return stageOuter;
}

/**
 * Widget Piring Keramik 3D "Isi Piringku Kemenkes RI" untuk halaman Beranda.
 * Menggantikan bar datar generik dengan visual piring terbagi proporsional (Karbo, Protein, Lemak/Sayur)
 * + skor & rekomendasi cepat.
 */
export function createIsiPiringku3DPlateWidget(
  piringku: IsiPiringkuScore,
  totalProteinG?: number,
): HTMLElement {
  const { carbsPct, proteinPct, fatPct } = piringku.macroSharePct;
  const carbsEnd = Math.min(100, Math.max(0, carbsPct));
  const proteinEnd = Math.min(100, carbsEnd + Math.max(0, proteinPct));
  const actualProteinG =
    totalProteinG !== undefined
      ? Math.round(totalProteinG)
      : Math.round((piringku.proteinAdequacyPct / 100) * piringku.targetProteinG);

  const plateWheel = createEl('div', {
    className:
      'plate-ceramic-ring relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white p-1.5 sm:h-28 sm:w-28',
    attrs: {
      role: 'img',
      'aria-label': `Visual piring Isi Piringku: karbohidrat ${carbsPct} persen, protein ${proteinPct} persen, lemak ${fatPct} persen`,
    },
    children: [
      createEl('div', {
        className: 'h-full w-full rounded-full border border-slate-900/15 p-2',
        attrs: {
          style: `background: conic-gradient(#059669 0% ${carbsEnd}%, #0284C7 ${carbsEnd}% ${proteinEnd}%, #F59E0B ${proteinEnd}% 100%);`,
        },
        children: [
          createEl('div', {
            className:
              'flex h-full w-full flex-col items-center justify-center rounded-full border border-[#E4DDD0] bg-[#FAF8F5] text-center shadow-inner',
            children: [
              createEl('span', {
                className: 'text-lg leading-none font-extrabold text-slate-900 tabular-nums',
                text: String(piringku.score),
              }),
              createEl('span', {
                className: 'mt-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-slate-500',
                text: 'dari 100',
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const card = createEl('section', {
    className: 'warm-card rounded-2xl p-4 sm:p-5',
    children: [
      createEl('div', {
        className: 'flex flex-col gap-4 sm:flex-row sm:items-center',
        children: [
          createEl('div', {
            className: 'flex items-center gap-4',
            children: [
              plateWheel,
              createEl('div', {
                className: 'min-w-0 flex-1 sm:hidden',
                children: [
                  createEl('p', {
                    className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-800',
                    text: 'Isi Piringku · Kemenkes RI',
                  }),
                  createEl('div', {
                    className: 'mt-1 flex flex-wrap items-center gap-1.5',
                    children: [createBadge(piringku.grade, piringku.tone)],
                  }),
                  createEl('p', {
                    className: 'mt-1.5 text-xs font-semibold text-slate-600 tabular-nums',
                    text: `Sayur ${piringku.vegSlotsCount}/3 piring · Protein ${actualProteinG}/${piringku.targetProteinG} g`,
                  }),
                ],
              }),
            ],
          }),
          createEl('div', {
            className: 'min-w-0 flex-1',
            children: [
              createEl('div', {
                className: 'hidden flex-wrap items-center justify-between gap-2 sm:flex',
                children: [
                  createEl('div', {
                    children: [
                      createEl('p', {
                        className:
                          'text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-800',
                        text: 'Skor Isi Piringku · Kemenkes RI',
                      }),
                      createEl('p', {
                        className: 'mt-0.5 text-xs font-semibold text-slate-600 tabular-nums',
                        text: `Sayur & buah: ${piringku.vegSlotsCount}/3 piring · Protein: ${actualProteinG}/${piringku.targetProteinG} g`,
                      }),
                    ],
                  }),
                  createBadge(piringku.grade, piringku.tone),
                ],
              }),
              createEl('div', {
                className:
                  'flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold text-slate-700 tabular-nums sm:mt-2.5',
                children: [
                  createEl('span', {
                    className: 'inline-flex items-center gap-1.5',
                    children: [
                      createEl('span', { className: 'h-2.5 w-2.5 rounded-full bg-emerald-600' }),
                      `Karbo ${carbsPct}%`,
                    ],
                  }),
                  createEl('span', {
                    className: 'inline-flex items-center gap-1.5',
                    children: [
                      createEl('span', { className: 'h-2.5 w-2.5 rounded-full bg-sky-600' }),
                      `Protein ${proteinPct}%`,
                    ],
                  }),
                  createEl('span', {
                    className: 'inline-flex items-center gap-1.5',
                    children: [
                      createEl('span', { className: 'h-2.5 w-2.5 rounded-full bg-amber-500' }),
                      `Lemak ${fatPct}%`,
                    ],
                  }),
                ],
              }),
              createEl('p', {
                className:
                  'mt-2.5 rounded-xl border border-[#E4DDD0] bg-[#FAF8F5] px-3 py-2 text-xs leading-relaxed text-slate-700',
                text: piringku.summaryTip,
              }),
            ],
          }),
        ],
      }),
    ],
  });

  return card;
}

/**
 * 4 Artefak UI Taktil untuk Kartu Cerita "30 Hari, 90 Piring" di Landing Page.
 * Menggantikan SVG persegi/wajah kartun kaku dengan mini-artefak produk nyata & foto makanan.
 */
export function createStoryArtifactVisual(chapter: 1 | 2 | 3 | 4): HTMLElement {
  if (chapter === 1) {
    // Bab 1: Struk Es Kopi Susu vs Meter Protein Kosong
    return createEl('div', {
      className:
        'flex h-32 flex-col justify-between rounded-xl border border-[#D6CFC2] bg-[#FAF8F5] p-3',
      children: [
        createEl('div', {
          className:
            'flex items-center justify-between rounded-lg border border-slate-900/15 bg-white px-2.5 py-1.5 text-[11px]',
          children: [
            createEl('span', {
              className: 'font-bold text-slate-800',
              text: 'Es Kopi Susu Gula Aren',
            }),
            createEl('span', {
              className: 'font-extrabold text-amber-700 tabular-nums',
              text: 'Rp22.000',
            }),
          ],
        }),
        createEl('div', {
          className: 'space-y-1',
          children: [
            createEl('div', {
              className:
                'flex items-center justify-between text-[10px] font-bold text-slate-600 tabular-nums',
              children: [
                createEl('span', { text: 'Protein jam 15.00' }),
                createEl('span', { className: 'text-red-600', text: '4 g / 55 g' }),
              ],
            }),
            createEl('div', {
              className: 'h-2 w-full overflow-hidden rounded-full bg-slate-200',
              children: [createEl('div', { className: 'h-full w-[10%] rounded-full bg-red-500' })],
            }),
          ],
        }),
      ],
    });
  }

  if (chapter === 2) {
    // Bab 2: Tumpukan 3 Foto Piring Nyata (25% / 40% / 35%)
    const plates = [
      { src: './photos/nasi-telur.webp', label: 'Pagi', price: '6rb' },
      { src: './photos/ikan-lauk.webp', label: 'Siang', price: '9,5rb' },
      { src: './photos/tempe-tahu.webp', label: 'Malam', price: '8,5rb' },
    ];
    return createEl('div', {
      className:
        'flex h-32 items-center justify-around gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-2.5 py-3',
      children: plates.map((p) =>
        createEl('div', {
          className: 'flex flex-col items-center gap-1',
          children: [
            createEl('div', {
              className:
                'h-14 w-14 overflow-hidden rounded-full border-[1.5px] border-slate-900 bg-white p-0.5 shadow-[2px_2px_0_0_#0F172A]',
              children: [
                createEl('img', {
                  className: 'h-full w-full rounded-full object-cover',
                  attrs: { src: p.src, alt: p.label, loading: 'lazy' },
                }),
              ],
            }),
            createEl('span', {
              className: 'text-[10px] font-extrabold text-slate-800 tabular-nums',
              text: `${p.label} · ${p.price}`,
            }),
          ],
        }),
      ),
    });
  }

  if (chapter === 3) {
    // Bab 3: Tanggal 28 + Indikator Saldo Aman vs Mi Instan 1/2
    return createEl('div', {
      className:
        'flex h-32 flex-col justify-between rounded-xl border border-amber-300/70 bg-slate-900 p-3 text-white',
      children: [
        createEl('div', {
          className: 'flex items-center justify-between text-[10px] font-bold',
          children: [
            createEl('span', { className: 'text-amber-400', text: '23:15 WIB · TANGGAL 28' }),
            createEl('span', {
              className: 'rounded-full bg-emerald-500/20 px-2 py-0.5 text-emerald-300',
              text: 'Saldo Aman',
            }),
          ],
        }),
        createEl('div', {
          className: 'rounded-lg border border-white/15 bg-white/10 px-2.5 py-2',
          children: [
            createEl('div', {
              className: 'flex items-center justify-between text-[11px] font-bold tabular-nums',
              children: [
                createEl('span', { className: 'text-slate-200', text: 'Sisa jatah 3 hari' }),
                createEl('span', { className: 'text-emerald-300', text: 'Rp78.500' }),
              ],
            }),
            createEl('p', {
              className: 'mt-0.5 text-[10px] text-slate-300',
              text: 'Kuota mi instan minggu ini: 1/2',
            }),
          ],
        }),
      ],
    });
  }

  // Bab 4: Papan Warteg Terverifikasi & Tag Harga Jujur
  return createEl('div', {
    className:
      'flex h-32 flex-col justify-between rounded-xl border border-emerald-200 bg-[#FAF8F5] p-3',
    children: [
      createEl('div', {
        className: 'flex items-center justify-between gap-1.5',
        children: [
          createEl('span', {
            className: 'inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-900',
            children: [
              createLucideIcon(MapPin, { size: 13, className: 'text-emerald-700' }),
              'Warteg Bu Tini',
            ],
          }),
          createEl('span', {
            className:
              'inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800',
            children: [createLucideIcon(Check, { size: 10 }), 'Terverifikasi'],
          }),
        ],
      }),
      createEl('div', {
        className:
          'flex items-center justify-between rounded-lg border border-[#E4DDD0] bg-white px-2.5 py-2 text-[11px]',
        children: [
          createEl('span', {
            className: 'inline-flex items-center gap-1 font-semibold text-slate-700',
            children: [
              createLucideIcon(Utensils, { size: 12, className: 'text-amber-600' }),
              'Nasi + Lauk + Sayur',
            ],
          }),
          createEl('span', {
            className: 'font-extrabold text-emerald-800 tabular-nums',
            text: 'Rp8–12rb',
          }),
        ],
      }),
    ],
  });
}
