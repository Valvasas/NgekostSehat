/**
 * Ilustrasi vektor SVG bergaya "Soft, Friendly & Sketchy" untuk karakter Gang Mangga.
 * Dibangun murni dengan `document.createElementNS` (tanpa innerHTML) agar ringan,
 * bebas XSS, dan menyatu dengan palet Emerald/Amber/Slate NgekosSehat.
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
 * Ilustrasi karakter **Si Nasi**: mangkok nasi hijau emerald yang ramah dengan uap hangat.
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
      // Offset pastel shadow (gaya riso Figma)
      svgEl('circle', { cx: 52, cy: 52, r: 34, fill: '#D1FAE5' }),
      // Uap hangat
      svgEl('path', {
        d: 'M36 28 C34 22, 39 20, 37 14',
        stroke: '#059669',
        'stroke-width': 2.5,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M48 25 C46 19, 51 17, 49 11',
        stroke: '#059669',
        'stroke-width': 2.5,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M60 28 C58 22, 63 20, 61 14',
        stroke: '#059669',
        'stroke-width': 2.5,
        'stroke-linecap': 'round',
      }),
      // Gundukan nasi putih
      svgEl('path', {
        d: 'M22 50 C22 33, 74 33, 74 50 Z',
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      // Hiasan daun bawang / wijen
      svgEl('circle', { cx: 40, cy: 40, r: 1.8, fill: '#059669' }),
      svgEl('circle', { cx: 55, cy: 39, r: 1.8, fill: '#059669' }),
      svgEl('circle', { cx: 48, cy: 36, r: 1.5, fill: '#F59E0B' }),
      // Mangkok hijau emerald
      svgEl('path', {
        d: 'M18 50 H78 C77 69, 64 78, 48 78 C32 78, 19 69, 18 50 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linejoin': 'round',
      }),
      // Kaki mangkok
      svgEl('rect', {
        x: 37,
        y: 77,
        width: 22,
        height: 6,
        rx: 2,
        fill: '#047857',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      // Ekspresi wajah ramah
      svgEl('path', {
        d: 'M36 60 Q39 56 42 60',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M54 60 Q57 56 60 60',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M43 66 Q48 70 53 66',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
      // Pipi merona
      svgEl('circle', { cx: 32, cy: 64, r: 2.5, fill: '#A7F3D0' }),
      svgEl('circle', { cx: 64, cy: 64, r: 2.5, fill: '#A7F3D0' }),
    ],
  );
}

/**
 * Ilustrasi karakter **Mi Kriting**: cup mi kuning amber bergelombang dengan garpu kecil.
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
      // Offset pastel shadow
      svgEl('circle', { cx: 50, cy: 52, r: 34, fill: '#FEF3C7' }),
      // Garpu di kanan
      svgEl('path', {
        d: 'M72 22 V62 M68 22 V34 M76 22 V34',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
      // Rambut mi keriting
      svgEl('path', {
        d: 'M24 38 C24 24, 70 24, 70 38',
        fill: '#F59E0B',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      svgEl('path', {
        d: 'M30 34 Q36 27 42 34 T54 34 T66 34',
        stroke: '#B45309',
        'stroke-width': 2,
        'stroke-linecap': 'round',
      }),
      // Badan cup
      svgEl('path', {
        d: 'M24 38 H70 L64 78 H30 L24 38 Z',
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linejoin': 'round',
      }),
      // Pita cup merah sambal / amber
      svgEl('path', {
        d: 'M25.5 46 H68.5 L67.3 54 H26.7 Z',
        fill: '#FDE68A',
      }),
      // Mata & senyum usil
      svgEl('circle', { cx: 40, cy: 59, r: 2.3, fill: '#0F172A' }),
      svgEl('circle', { cx: 54, cy: 59, r: 2.3, fill: '#0F172A' }),
      svgEl('path', {
        d: 'M42 66 Q47 70 53 65',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
    ],
  );
}

/**
 * Ilustrasi hero **Raka** di kost bersama mangkok makanan dan rice cooker mini.
 */
export function createRakaHeroIllustration(size = 180): SVGElement {
  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 200 180',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      // Latar lingkaran pastel
      svgEl('circle', { cx: 100, cy: 92, r: 74, fill: '#ECFDF5' }),
      // Tikar kost
      svgEl('ellipse', {
        cx: 94,
        cy: 146,
        rx: 66,
        ry: 14,
        fill: '#D1FAE5',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      // Rice cooker mini di samping kanan
      svgEl('rect', {
        x: 136,
        y: 106,
        width: 34,
        height: 30,
        rx: 7,
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      svgEl('path', {
        d: 'M136 116 H170',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      svgEl('rect', { x: 148, y: 123, width: 10, height: 6, rx: 2, fill: '#059669' }),
      svgEl('path', {
        d: 'M146 106 C146 100, 160 100, 160 106',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      // Kaos hijau Raka
      svgEl('path', {
        d: 'M62 138 C64 106, 72 98, 92 98 C112 98, 120 106, 122 138 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      // Kepala Raka
      svgEl('circle', {
        cx: 92,
        cy: 72,
        r: 22,
        fill: '#FDE68A',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      // Rambut
      svgEl('path', {
        d: 'M71 68 C71 48, 113 46, 113 68 C104 59, 82 59, 71 68 Z',
        fill: '#0F172A',
      }),
      // Wajah senyum
      svgEl('circle', { cx: 85, cy: 73, r: 2, fill: '#0F172A' }),
      svgEl('circle', { cx: 99, cy: 73, r: 2, fill: '#0F172A' }),
      svgEl('path', {
        d: 'M86 81 Q92 86 98 81',
        stroke: '#0F172A',
        'stroke-width': 2,
        'stroke-linecap': 'round',
      }),
      // Mangkok hangat yang dipegang Raka
      svgEl('path', {
        d: 'M48 112 H76 C75 123, 68 128, 62 128 C56 128, 49 123, 48 112 Z',
        fill: '#F59E0B',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      // Bintang kecil
      svgEl('path', {
        d: 'M46 54 L48 60 L54 62 L48 64 L46 70 L44 64 L38 62 L44 60 Z',
        fill: '#F59E0B',
      }),
    ],
  );
}

/**
 * Avatar ilustrasi **Bu Tini** (Ibu Warteg Gang Mangga).
 */
export function createBuTiniAvatar(size = 56): SVGElement {
  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 64 64',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    [
      svgEl('circle', {
        cx: 32,
        cy: 32,
        r: 29,
        fill: '#ECFDF5',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      // Kerudung hijau emerald
      svgEl('path', {
        d: 'M16 54 C16 34, 21 16, 32 16 C43 16, 48 34, 48 54 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 1.8,
      }),
      // Wajah
      svgEl('circle', {
        cx: 32,
        cy: 32,
        r: 10.5,
        fill: '#FDE68A',
        stroke: '#0F172A',
        'stroke-width': 1.8,
      }),
      // Celemek kuning
      svgEl('path', {
        d: 'M22 46 H42 L44 58 H20 Z',
        fill: '#F59E0B',
        stroke: '#0F172A',
        'stroke-width': 1.8,
      }),
      svgEl('circle', { cx: 28.5, cy: 31, r: 1.4, fill: '#0F172A' }),
      svgEl('circle', { cx: 35.5, cy: 31, r: 1.4, fill: '#0F172A' }),
      svgEl('path', {
        d: 'M28.5 36 Q32 39 35.5 36',
        stroke: '#0F172A',
        'stroke-width': 1.6,
        'stroke-linecap': 'round',
      }),
    ],
  );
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
  gText3.textContent = 'TUA ✓';

  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 96 96',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
      class: '-rotate-6',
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
