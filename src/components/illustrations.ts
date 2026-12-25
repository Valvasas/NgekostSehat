/**
 * Ilustrasi vektor objek & emblem keramik bergaya "Warm Kost Table & Tactile Enamel".
 * Dibangun murni dengan `document.createElementNS` (tanpa innerHTML, bebas XSS, bebas AI slop,
 * dan tanpa karakter stick-figure manusia generik).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(
  tag: string,
  attrs: Record<string, string | number>,
  children: SVGElement[] = [],
): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, String(value));
  }
  for (const child of children) {
    el.appendChild(child);
  }
  return el;
}

/**
 * Garis bawah coretan sketsa tangan untuk headline hero (`dompet nggak meriang.`).
 */
export function createSketchUnderlineSvg(className = 'w-full h-3.5'): SVGElement {
  return svgEl(
    'svg',
    {
      viewBox: '0 0 280 18',
      fill: 'none',
      class: className,
      preserveAspectRatio: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      svgEl('path', {
        d: 'M4 12 C68 5, 162 4, 276 11',
        stroke: '#F59E0B',
        'stroke-width': 5,
        'stroke-linecap': 'round',
        style: '--dash-len: 290;',
        class: 'anim-draw-path',
      }),
    ],
  );
}

/**
 * Panah melengkung sketsa untuk menghubungkan 3 langkah Cara Kerja di Landing Page.
 */
export function createCurvedStepArrowSvg(): SVGElement {
  return svgEl(
    'svg',
    {
      width: 44,
      height: 28,
      viewBox: '0 0 44 28',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
      class: 'hidden md:block shrink-0 text-slate-400',
    },
    [
      svgEl('path', {
        d: 'M3 20 C14 6, 28 6, 39 16',
        stroke: 'currentColor',
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
        style: '--dash-len: 52;',
        class: 'anim-draw-path',
      }),
      svgEl('path', {
        d: 'M33 16 L40 17 L37 10',
        stroke: 'currentColor',
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
    ],
  );
}

/**
 * Maskot **Si Nasi** v3: Mangkok keramik enamel hijau emerald berdimensi 3D dengan kilau bibir piring,
 * sumpit kayu silang, nasi hangat bertekstur, dan uap lembut.
 */
export function createSiNasiIllustration(size = 80): SVGElement {
  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 96 96',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      // Bayangan alas hangat
      svgEl('ellipse', { cx: 48, cy: 84, rx: 28, ry: 5.5, fill: '#E4DDD0' }),
      // Sumpit kayu di belakang mangkok
      svgEl('path', {
        d: 'M24 38 L78 23',
        stroke: '#B45309',
        'stroke-width': 3.2,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M28 43 L80 31',
        stroke: '#D97706',
        'stroke-width': 2.8,
        'stroke-linecap': 'round',
      }),
      // Uap hangat
      svgEl('g', { class: 'anim-steam' }, [
        svgEl('path', {
          d: 'M36 25 C34 19, 39 17, 37 11',
          stroke: '#059669',
          'stroke-width': 2.3,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: 'M48 22 C46 16, 51 14, 49 8',
          stroke: '#059669',
          'stroke-width': 2.3,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: 'M60 25 C58 19, 63 17, 61 11',
          stroke: '#059669',
          'stroke-width': 2.3,
          'stroke-linecap': 'round',
        }),
      ]),
      // Gundukan nasi hangat + tekstur bulir
      svgEl('path', {
        d: 'M20 49 C20 31, 76 31, 76 49 Z',
        fill: '#FAF8F5',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      svgEl('path', {
        d: 'M28 45 C32 37, 64 37, 68 45',
        stroke: '#E4DDD0',
        'stroke-width': 2,
        'stroke-linecap': 'round',
      }),
      // Garnish daun bawang & wijen
      svgEl('circle', { cx: 39, cy: 39, r: 2, fill: '#059669' }),
      svgEl('circle', { cx: 56, cy: 38, r: 2, fill: '#059669' }),
      svgEl('circle', { cx: 48, cy: 35, r: 1.8, fill: '#F59E0B' }),
      // Bibir mangkok enamel
      svgEl('rect', {
        x: 15,
        y: 47,
        width: 66,
        height: 6,
        rx: 3,
        fill: '#047857',
        stroke: '#0F172A',
        'stroke-width': 2.1,
      }),
      // Badan mangkok keramik hijau kangkung
      svgEl('path', {
        d: 'M18 53 H78 C77 71, 64 80, 48 80 C32 80, 19 71, 18 53 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linejoin': 'round',
      }),
      // Kilau sisi kiri & bayangan sisi kanan (kedalaman 3D)
      svgEl('path', {
        d: 'M24 58 C25 67, 30 72, 36 74',
        stroke: '#34D399',
        'stroke-width': 2.5,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M71 57 C70 67, 64 74, 54 77',
        stroke: '#047857',
        'stroke-width': 3.5,
        'stroke-linecap': 'round',
      }),
      // Kaki mangkok
      svgEl('rect', {
        x: 36,
        y: 79,
        width: 24,
        height: 5.5,
        rx: 2,
        fill: '#064E3B',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      // Wajah ramah minimalis
      svgEl('path', {
        d: 'M36 63 Q39 59 42 63',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M54 63 Q57 59 60 63',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M43 69 Q48 73 53 69',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
      svgEl('circle', { cx: 32, cy: 67, r: 2.5, fill: '#A7F3D0' }),
      svgEl('circle', { cx: 64, cy: 67, r: 2.5, fill: '#A7F3D0' }),
    ],
  );
}

/**
 * Emblem **Mi Kriting** v3: Cup mi isometrik berdimensi dengan tutup foil terbuka,
 * gelombang mi kuning keemasan, pita merah-amber, dan garpu besi.
 */
export function createMiKritingIllustration(size = 80): SVGElement {
  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 96 96',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      svgEl('ellipse', { cx: 48, cy: 84, rx: 24, ry: 5, fill: '#E4DDD0' }),
      // Garpu di samping cup
      svgEl('path', {
        d: 'M74 20 V64 M70 20 V33 M78 20 V33',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
      // Tutup foil terbuka ke kiri atas
      svgEl('path', {
        d: 'M24 37 L15 24 C24 19, 36 20, 44 26 L36 37 Z',
        fill: '#FEF3C7',
        stroke: '#0F172A',
        'stroke-width': 2,
        'stroke-linejoin': 'round',
      }),
      // Gundukan mi keriting
      svgEl('path', {
        d: 'M23 39 C23 23, 71 23, 71 39 Z',
        fill: '#F59E0B',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      svgEl('path', {
        d: 'M29 35 Q35 28 41 35 T53 35 T65 35',
        stroke: '#92400E',
        'stroke-width': 2,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M33 30 Q39 25 45 30 T59 30',
        stroke: '#FEF3C7',
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
      }),
      // Badan cup
      svgEl('path', {
        d: 'M22 39 H72 L65 81 H29 L22 39 Z',
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linejoin': 'round',
      }),
      // Pita cup warna hangat
      svgEl('path', {
        d: 'M23.5 47 H70.5 L69.2 55 H24.8 Z',
        fill: '#FDE68A',
      }),
      svgEl('path', {
        d: 'M25.5 55 H68.5 L68 58 H26 Z',
        fill: '#DC2626',
      }),
      // Ekspresi genit (kedip 1 mata)
      svgEl('circle', { cx: 39, cy: 65, r: 2.3, fill: '#0F172A' }),
      svgEl('path', {
        d: 'M52 65 Q55.5 62 59 65',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M42 71 Q47 75 53 70',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
    ],
  );
}

/**
 * Emblem **Meja Kost Raka** v3 (pengganti stick-figure manusia):
 * Still-life rice cooker mini menyala + mangkok hangat + buku catatan & kacamata mahasiswa.
 */
export function createRakaHeroIllustration(size = 120): SVGElement {
  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 120 120',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      // Alas meja bulat hangat
      svgEl('circle', {
        cx: 60,
        cy: 60,
        r: 50,
        fill: '#ECFDF5',
        stroke: '#D6CFC2',
        'stroke-width': 1.5,
      }),
      svgEl('ellipse', { cx: 60, cy: 92, rx: 40, ry: 7, fill: '#D1FAE5' }),
      // Buku catatan kuliah di sisi kiri
      svgEl('rect', {
        x: 18,
        y: 66,
        width: 34,
        height: 24,
        rx: 4,
        fill: '#FEF3C7',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      svgEl('path', {
        d: 'M24 73 H46 M24 79 H42',
        stroke: '#B45309',
        'stroke-width': 2,
        'stroke-linecap': 'round',
      }),
      // Rice cooker sakti anak kost di tengah-kanan
      svgEl('path', {
        d: 'M58 46 C58 37, 94 37, 94 46 Z',
        fill: '#E2E8F0',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      svgEl('rect', {
        x: 54,
        y: 46,
        width: 44,
        height: 44,
        rx: 10,
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      svgEl('path', { d: 'M54 57 H98', stroke: '#0F172A', 'stroke-width': 2 }),
      // Panel tombol COOK menyala hijau
      svgEl('rect', {
        x: 66,
        y: 66,
        width: 20,
        height: 12,
        rx: 4,
        fill: '#0F172A',
      }),
      svgEl('circle', { cx: 72, cy: 72, r: 2.5, fill: '#34D399' }),
      svgEl('rect', { x: 77, y: 70.5, width: 6, height: 3, rx: 1, fill: '#F59E0B' }),
      // Uap rice cooker
      svgEl('g', { class: 'anim-steam' }, [
        svgEl('path', {
          d: 'M71 34 C69 29, 74 27, 72 22',
          stroke: '#059669',
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: 'M81 33 C79 28, 84 26, 82 21',
          stroke: '#059669',
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
        }),
      ]),
      // Bintang kecil aksen
      svgEl('path', {
        d: 'M34 34 L36 39 L41 41 L36 43 L34 48 L32 43 L27 41 L32 39 Z',
        fill: '#F59E0B',
      }),
    ],
  );
}

/**
 * Emblem **Warteg Bu Tini** v3 (pengganti stick-figure wajah manusia):
 * Tenda kanopi warteg hijau-krem + panci sayur hangat & sendok sayur kayu.
 */
export function createBuTiniAvatar(size = 64): SVGElement {
  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 80 80',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      svgEl('circle', {
        cx: 40,
        cy: 40,
        r: 36,
        fill: '#FEF3C7',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      // Kanopi warteg bergaris
      svgEl('path', {
        d: 'M14 31 L20 18 H60 L66 31 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 2,
        'stroke-linejoin': 'round',
      }),
      svgEl('path', {
        d: 'M28 18 L26 31 M40 18 V31 M52 18 L54 31',
        stroke: '#FAF8F5',
        'stroke-width': 3.5,
      }),
      // Sendok sayur kayu (centong)
      svgEl('path', {
        d: 'M53 38 L61 28',
        stroke: '#92400E',
        'stroke-width': 3,
        'stroke-linecap': 'round',
      }),
      // Panci kuah hangat
      svgEl('path', {
        d: 'M22 44 H58 V58 C58 63, 53 66, 48 66 H32 C27 66, 22 63, 22 58 Z',
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 2,
        'stroke-linejoin': 'round',
      }),
      svgEl('rect', {
        x: 20,
        y: 41,
        width: 40,
        height: 5,
        rx: 2.5,
        fill: '#F59E0B',
        stroke: '#0F172A',
        'stroke-width': 1.8,
      }),
      // Pita label "WARTEG"
      svgEl('rect', { x: 30, y: 52, width: 20, height: 6, rx: 3, fill: '#D1FAE5' }),
    ],
  );
}

/**
 * Fallback SVG cerita bersih (tetap diekspor untuk kompatibilitas modul).
 * Landing page v3 utamanya memakai `createStoryArtifactVisual` dari `visual3d.ts`.
 */
export function createStorySceneSvg(chapter: 1 | 2 | 3 | 4): SVGElement {
  if (chapter === 1) return createRakaHeroIllustration(110);
  if (chapter === 2) return createSiNasiIllustration(96);
  if (chapter === 3) return createMiKritingIllustration(96);
  return createBuTiniAvatar(96);
}

/**
 * Badge emblem karakter bebas stick-figure untuk Kartu "Penghuni Lorong Kost".
 */
export function createCharacterArtifactBadge(
  key: 'raka' | 'siNasi' | 'buTini' | 'miKriting',
  size = 86,
): SVGElement {
  if (key === 'raka') return createRakaHeroIllustration(size);
  if (key === 'siNasi') return createSiNasiIllustration(size);
  if (key === 'buTini') return createBuTiniAvatar(size);
  return createMiKritingIllustration(size);
}

/**
 * Stempel bulat **"LULUS TANGGAL TUA"** untuk Rapor 90 Piring & Landing Banner.
 */
export function createLulusTanggalTuaStamp(size = 86): SVGElement {
  const gText1 = svgEl('text', {
    x: 48,
    y: 41,
    'text-anchor': 'middle',
    fill: '#A7F3D0',
    'font-size': 10,
    'font-weight': 800,
    'letter-spacing': '0.08em',
  });
  gText1.textContent = 'LULUS';

  const gText2 = svgEl('text', {
    x: 48,
    y: 53,
    'text-anchor': 'middle',
    fill: '#FFFFFF',
    'font-size': 9.5,
    'font-weight': 800,
    'letter-spacing': '0.05em',
  });
  gText2.textContent = 'TANGGAL';

  const gText3 = svgEl('text', {
    x: 48,
    y: 65,
    'text-anchor': 'middle',
    fill: '#F59E0B',
    'font-size': 10,
    'font-weight': 800,
    'letter-spacing': '0.08em',
  });
  gText3.textContent = 'TUA';

  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 96 96',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
      class: '-rotate-6 shrink-0',
    },
    [
      svgEl('circle', {
        cx: 48,
        cy: 48,
        r: 40,
        fill: '#064E3B',
        stroke: '#34D399',
        'stroke-width': 2.5,
        'stroke-dasharray': '5 3',
      }),
      svgEl('circle', {
        cx: 48,
        cy: 48,
        r: 33,
        stroke: '#A7F3D0',
        'stroke-width': 1.2,
      }),
      gText1,
      gText2,
      gText3,
    ],
  );
}
