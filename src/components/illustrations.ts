/**
 * Ilustrasi vektor SVG bergaya "Soft, Friendly & Sketchy" untuk karakter Gang Mangga
 * dan aksen coretan tangan Figma. Dibangun murni dengan `document.createElementNS`
 * (tanpa innerHTML) agar ringan, bebas XSS, dan seragam dengan palet NgekosSehat.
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
 * Garis bawah coretan sketsa tangan untuk headline hero (`dompet tetap selamat.`).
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
 * Ilustrasi karakter **Si Nasi**: mangkok nasi hijau emerald ramah dengan uap hangat lembut.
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
      svgEl('circle', { cx: 52, cy: 52, r: 34, fill: '#D1FAE5' }),
      svgEl('g', { class: 'anim-steam' }, [
        svgEl('path', {
          d: 'M36 28 C34 22, 39 20, 37 14',
          stroke: '#059669',
          'stroke-width': 2.4,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: 'M48 25 C46 19, 51 17, 49 11',
          stroke: '#059669',
          'stroke-width': 2.4,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: 'M60 28 C58 22, 63 20, 61 14',
          stroke: '#059669',
          'stroke-width': 2.4,
          'stroke-linecap': 'round',
        }),
      ]),
      svgEl('path', {
        d: 'M22 50 C22 33, 74 33, 74 50 Z',
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      svgEl('circle', { cx: 40, cy: 40, r: 1.8, fill: '#059669' }),
      svgEl('circle', { cx: 55, cy: 39, r: 1.8, fill: '#059669' }),
      svgEl('circle', { cx: 48, cy: 36, r: 1.5, fill: '#F59E0B' }),
      svgEl('path', {
        d: 'M18 50 H78 C77 69, 64 78, 48 78 C32 78, 19 69, 18 50 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linejoin': 'round',
      }),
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
      svgEl('circle', { cx: 50, cy: 52, r: 34, fill: '#FEF3C7' }),
      svgEl('path', {
        d: 'M72 22 V62 M68 22 V34 M76 22 V34',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
      }),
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
      svgEl('path', {
        d: 'M24 38 H70 L64 78 H30 L24 38 Z',
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 2.2,
        'stroke-linejoin': 'round',
      }),
      svgEl('path', {
        d: 'M25.5 46 H68.5 L67.3 54 H26.7 Z',
        fill: '#FDE68A',
      }),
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
      svgEl('circle', { cx: 100, cy: 92, r: 74, fill: '#ECFDF5' }),
      svgEl('ellipse', {
        cx: 94,
        cy: 146,
        rx: 66,
        ry: 14,
        fill: '#D1FAE5',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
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
      svgEl('path', { d: 'M136 116 H170', stroke: '#0F172A', 'stroke-width': 2 }),
      svgEl('rect', { x: 148, y: 123, width: 10, height: 6, rx: 2, fill: '#059669' }),
      svgEl('path', {
        d: 'M146 106 C146 100, 160 100, 160 106',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      svgEl('path', {
        d: 'M62 138 C64 106, 72 98, 92 98 C112 98, 120 106, 122 138 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      svgEl('circle', {
        cx: 92,
        cy: 72,
        r: 22,
        fill: '#FDE68A',
        stroke: '#0F172A',
        'stroke-width': 2.2,
      }),
      svgEl('path', {
        d: 'M71 68 C71 48, 113 46, 113 68 C104 59, 82 59, 71 68 Z',
        fill: '#0F172A',
      }),
      svgEl('circle', { cx: 85, cy: 73, r: 2, fill: '#0F172A' }),
      svgEl('circle', { cx: 99, cy: 73, r: 2, fill: '#0F172A' }),
      svgEl('path', {
        d: 'M86 81 Q92 86 98 81',
        stroke: '#0F172A',
        'stroke-width': 2,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M48 112 H76 C75 123, 68 128, 62 128 C56 128, 49 123, 48 112 Z',
        fill: '#F59E0B',
        stroke: '#0F172A',
        'stroke-width': 2,
      }),
      svgEl('path', {
        d: 'M46 54 L48 60 L54 62 L48 64 L46 70 L44 64 L38 62 L44 60 Z',
        fill: '#F59E0B',
      }),
    ],
  );
}

/**
 * 4 ilustrasi adegan untuk kartu cerita **30 hari, 90 piring** sesuai Figma Landing 1440.
 */
export function createStorySceneSvg(chapter: 1 | 2 | 3 | 4): SVGElement {
  if (chapter === 1) {
    return svgEl(
      'svg',
      { viewBox: '0 0 200 116', fill: 'none', class: 'h-full w-full', 'aria-hidden': 'true' },
      [
        svgEl('rect', { width: 200, height: 116, rx: 12, fill: '#E0F2FE' }),
        svgEl('ellipse', { cx: 100, cy: 96, rx: 64, ry: 9, fill: '#BAE6FD' }),
        svgEl('path', {
          d: 'M72 95 C74 68, 82 62, 98 62 C114 62, 122 68, 124 95 Z',
          fill: '#059669',
          stroke: '#0F172A',
          'stroke-width': 2,
        }),
        svgEl('circle', {
          cx: 98,
          cy: 44,
          r: 17,
          fill: '#FDE68A',
          stroke: '#0F172A',
          'stroke-width': 2,
        }),
        svgEl('path', {
          d: 'M82 40 C82 26, 114 25, 114 40 C106 33, 90 33, 82 40 Z',
          fill: '#0F172A',
        }),
        svgEl('path', {
          d: 'M93 50 Q98 54 103 50',
          stroke: '#0F172A',
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
        }),
        svgEl('rect', {
          x: 132,
          y: 66,
          width: 28,
          height: 24,
          rx: 6,
          fill: '#FFFFFF',
          stroke: '#0F172A',
          'stroke-width': 1.8,
        }),
        svgEl('rect', { x: 141, y: 76, width: 10, height: 5, rx: 1.5, fill: '#059669' }),
        svgEl('path', {
          d: 'M52 72 H74 C73 82, 68 86, 63 86 C58 86, 53 82, 52 72 Z',
          fill: '#F59E0B',
          stroke: '#0F172A',
          'stroke-width': 1.8,
        }),
      ],
    );
  }

  if (chapter === 2) {
    return svgEl(
      'svg',
      { viewBox: '0 0 200 116', fill: 'none', class: 'h-full w-full', 'aria-hidden': 'true' },
      [
        svgEl('rect', { width: 200, height: 116, rx: 12, fill: '#ECFDF5' }),
        svgEl('rect', {
          x: 26,
          y: 80,
          width: 148,
          height: 14,
          rx: 5,
          fill: '#D1FAE5',
          stroke: '#0F172A',
          'stroke-width': 1.8,
        }),
        svgEl('rect', {
          x: 52,
          y: 68,
          width: 58,
          height: 12,
          rx: 3,
          fill: '#FFFFFF',
          stroke: '#0F172A',
          'stroke-width': 1.8,
        }),
        svgEl('ellipse', {
          cx: 81,
          cy: 62,
          rx: 22,
          ry: 6,
          fill: '#FEF3C7',
          stroke: '#0F172A',
          'stroke-width': 1.8,
        }),
        svgEl('circle', { cx: 81, cy: 60, r: 5, fill: '#F59E0B' }),
        svgEl('path', {
          d: 'M126 52 H156 V80 H126 Z',
          fill: '#059669',
          stroke: '#0F172A',
          'stroke-width': 1.8,
        }),
        svgEl('path', {
          d: 'M72 48 C70 40, 76 38, 74 30',
          stroke: '#059669',
          'stroke-width': 2,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: 'M90 48 C88 40, 94 38, 92 30',
          stroke: '#059669',
          'stroke-width': 2,
          'stroke-linecap': 'round',
        }),
        svgEl('circle', {
          cx: 141,
          cy: 64,
          r: 6,
          fill: '#FFFFFF',
          stroke: '#0F172A',
          'stroke-width': 1.6,
        }),
      ],
    );
  }

  if (chapter === 3) {
    const dayText = svgEl('text', {
      x: 51,
      y: 52,
      'text-anchor': 'middle',
      fill: '#0F172A',
      'font-size': 16,
      'font-weight': 800,
    });
    dayText.textContent = '28';
    return svgEl(
      'svg',
      { viewBox: '0 0 200 116', fill: 'none', class: 'h-full w-full', 'aria-hidden': 'true' },
      [
        svgEl('rect', { width: 200, height: 116, rx: 12, fill: '#FEF3C7' }),
        svgEl('rect', {
          x: 30,
          y: 20,
          width: 42,
          height: 42,
          rx: 8,
          fill: '#FFFFFF',
          stroke: '#0F172A',
          'stroke-width': 1.8,
        }),
        svgEl('rect', {
          x: 30,
          y: 20,
          width: 42,
          height: 13,
          rx: 6,
          fill: '#059669',
          stroke: '#0F172A',
          'stroke-width': 1.6,
        }),
        dayText,
        svgEl('rect', { x: 94, y: 24, width: 76, height: 50, rx: 10, fill: '#0F172A' }),
        svgEl('circle', { cx: 152, cy: 40, r: 9, fill: '#FDE68A' }),
        svgEl('path', {
          d: 'M116 40 H126 M108 54 H132',
          stroke: '#34D399',
          'stroke-width': 2.5,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: 'M44 92 H156',
          stroke: '#0F172A',
          'stroke-width': 2,
          'stroke-linecap': 'round',
        }),
        svgEl('rect', {
          x: 64,
          y: 76,
          width: 72,
          height: 16,
          rx: 6,
          fill: '#F59E0B',
          stroke: '#0F172A',
          'stroke-width': 1.8,
        }),
      ],
    );
  }

  return svgEl(
    'svg',
    { viewBox: '0 0 200 116', fill: 'none', class: 'h-full w-full', 'aria-hidden': 'true' },
    [
      svgEl('rect', { width: 200, height: 116, rx: 12, fill: '#ECFDF5' }),
      svgEl('rect', {
        x: 38,
        y: 42,
        width: 106,
        height: 54,
        rx: 6,
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 1.8,
      }),
      svgEl('path', {
        d: 'M30 42 H152 L144 26 H38 L30 42 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 1.8,
      }),
      svgEl('path', {
        d: 'M56 26 V42 M82 26 V42 M108 26 V42 M134 26 V42',
        stroke: '#A7F3D0',
        'stroke-width': 3,
      }),
      svgEl('rect', {
        x: 52,
        y: 58,
        width: 32,
        height: 22,
        rx: 3,
        fill: '#FEF3C7',
        stroke: '#0F172A',
        'stroke-width': 1.5,
      }),
      svgEl('rect', {
        x: 96,
        y: 58,
        width: 32,
        height: 22,
        rx: 3,
        fill: '#D1FAE5',
        stroke: '#0F172A',
        'stroke-width': 1.5,
      }),
      svgEl('path', {
        d: 'M166 56 C166 47, 179 47, 179 56 C179 65, 172.5 72, 172.5 72 C172.5 72, 166 65, 166 56 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 1.6,
      }),
      svgEl('circle', { cx: 172.5, cy: 56, r: 2.5, fill: '#FFFFFF' }),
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
      svgEl('path', {
        d: 'M16 54 C16 34, 21 16, 32 16 C43 16, 48 34, 48 54 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 1.8,
      }),
      svgEl('circle', {
        cx: 32,
        cy: 32,
        r: 10.5,
        fill: '#FDE68A',
        stroke: '#0F172A',
        'stroke-width': 1.8,
      }),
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
