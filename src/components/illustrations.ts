/**
 * Pusat ilustrasi editorial hand-drawn (WebP) dan vektor SVG ringan NgekosSehat.
 * Seluruh elemen dibangun via `document.createElement` / `createElementNS` (tanpa innerHTML)
 * agar aman dari XSS, cepat dimuat, dan selaras dengan gaya "Editorial Hand-Drawn & Sketchy".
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

export type CharacterKey = 'raka' | 'siNasi' | 'buTini' | 'miKriting';

const CHARACTER_ASSET_MAP: Record<CharacterKey, { src: string; alt: string; bg: string }> = {
  raka: {
    src: './illustrations/char-raka.webp',
    alt: 'Ilustrasi Raka, mahasiswa rantau sambil pegang mangkok nasi hangat',
    bg: 'bg-sky-50',
  },
  siNasi: {
    src: './illustrations/char-sinasi.webp',
    alt: 'Ilustrasi Si Nasi, mangkok nasi hangat dengan sendok kayu',
    bg: 'bg-emerald-50',
  },
  buTini: {
    src: './illustrations/char-butini.webp',
    alt: 'Ilustrasi Bu Tini, ibu warteg ramah dengan centong kayu',
    bg: 'bg-amber-50',
  },
  miKriting: {
    src: './illustrations/char-mikriting.webp',
    alt: 'Ilustrasi Mi Kriting, cup mi instan kuning yang jahil',
    bg: 'bg-rose-50',
  },
};

const STORY_ASSET_MAP: Record<1 | 2 | 3 | 4, { src: string; alt: string }> = {
  1: {
    src: './illustrations/story-bab1.webp',
    alt: 'Raka minum es kopi di awal bulan sementara Si Nasi mengintip khawatir dari balik buku',
  },
  2: {
    src: './illustrations/story-bab2.webp',
    alt: 'Rice cooker mengepul di meja kost bersama tiga piring lauk seimbang',
  },
  3: {
    src: './illustrations/story-bab3.webp',
    alt: 'Suasana malam tanggal tua dengan Mi Kriting dan Si Nasi di meja belajar',
  },
  4: {
    src: './illustrations/story-bab4.webp',
    alt: 'Warteg Bu Tini bertenda garis hijau-krem yang hangat di sore hari',
  },
};

/**
 * Helper aman untuk merender gambar editorial WebP memakai DOM API murni.
 */
export function createEditorialImage(options: {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  eager?: boolean;
}): HTMLImageElement {
  const img = document.createElement('img');
  img.src = options.src;
  img.alt = options.alt;
  img.decoding = 'async';
  img.loading = options.eager ? 'eager' : 'lazy';
  if (options.width) img.width = options.width;
  if (options.height) img.height = options.height;
  if (options.className) img.className = options.className;
  return img;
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
 * Logo vektor ringkas **Si Nasi** khusus ikon navbar, sidebar, dan header kecil (`<= 40px`).
 */
export function createSiNasiLogoSvg(size = 34): SVGElement {
  return svgEl(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 96 96',
      fill: 'none',
      'aria-hidden': 'true',
      focusable: 'false',
      class: 'shrink-0',
    },
    [
      svgEl('circle', { cx: 48, cy: 52, r: 34, fill: '#D1FAE5' }),
      svgEl('g', { class: 'anim-steam' }, [
        svgEl('path', {
          d: 'M36 28 C34 22, 39 20, 37 14',
          stroke: '#059669',
          'stroke-width': 2.8,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: 'M48 25 C46 19, 51 17, 49 11',
          stroke: '#059669',
          'stroke-width': 2.8,
          'stroke-linecap': 'round',
        }),
        svgEl('path', {
          d: 'M60 28 C58 22, 63 20, 61 14',
          stroke: '#059669',
          'stroke-width': 2.8,
          'stroke-linecap': 'round',
        }),
      ]),
      svgEl('path', {
        d: 'M22 50 C22 33, 74 33, 74 50 Z',
        fill: '#FFFFFF',
        stroke: '#0F172A',
        'stroke-width': 2.6,
      }),
      svgEl('circle', { cx: 40, cy: 40, r: 2, fill: '#059669' }),
      svgEl('circle', { cx: 55, cy: 39, r: 2, fill: '#059669' }),
      svgEl('circle', { cx: 48, cy: 36, r: 1.8, fill: '#F59E0B' }),
      svgEl('path', {
        d: 'M18 50 H78 C77 69, 64 78, 48 78 C32 78, 19 69, 18 50 Z',
        fill: '#059669',
        stroke: '#0F172A',
        'stroke-width': 2.6,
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
        'stroke-width': 2.2,
      }),
      svgEl('path', {
        d: 'M36 60 Q39 56 42 60',
        stroke: '#0F172A',
        'stroke-width': 2.4,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M54 60 Q57 56 60 60',
        stroke: '#0F172A',
        'stroke-width': 2.4,
        'stroke-linecap': 'round',
      }),
      svgEl('path', {
        d: 'M43 66 Q48 70 53 66',
        stroke: '#0F172A',
        'stroke-width': 2.4,
        'stroke-linecap': 'round',
      }),
    ],
  );
}

/**
 * Potret karakter editorial hand-drawn dalam bingkai rapi.
 */
export function createCharacterIllustration(
  key: CharacterKey,
  options: {
    size?: number;
    className?: string;
    rounded?: 'full' | 'xl' | '2xl';
    eager?: boolean;
  } = {},
): HTMLElement {
  const asset = CHARACTER_ASSET_MAP[key];
  const roundedClass =
    options.rounded === 'xl'
      ? 'rounded-xl'
      : options.rounded === '2xl'
        ? 'rounded-2xl'
        : 'rounded-full';
  const wrap = document.createElement('div');
  wrap.className = `editorial-img-frame shrink-0 ${roundedClass} ${asset.bg} ${options.className ?? ''}`;
  if (options.size) {
    wrap.style.width = `${options.size}px`;
    wrap.style.height = `${options.size}px`;
  }
  const img = createEditorialImage({
    src: asset.src,
    alt: asset.alt,
    width: options.size ?? 440,
    height: options.size ?? 440,
    eager: options.eager,
    className: 'h-full w-full object-cover object-top',
  });
  wrap.appendChild(img);
  return wrap;
}

/**
 * Karakter **Si Nasi**: memakai logo SVG crisp untuk ukuran ikon kecil (`<= 40px`),
 * dan ilustrasi editorial hand-drawn WebP untuk kartu sapaan, onboarding, & modal.
 */
export function createSiNasiIllustration(size = 80): HTMLElement | SVGElement {
  if (size <= 40) {
    return createSiNasiLogoSvg(size);
  }
  return createCharacterIllustration('siNasi', { size, rounded: '2xl' });
}

/**
 * Karakter **Mi Kriting**: cup mi kuning amber dengan gaya tinta & gouache editorial.
 */
export function createMiKritingIllustration(size = 80): HTMLElement {
  return createCharacterIllustration('miKriting', { size, rounded: 'full' });
}

/**
 * Avatar ilustrasi **Bu Tini** (Ibu Warteg andalan).
 */
export function createBuTiniAvatar(size = 56): HTMLElement {
  return createCharacterIllustration('buTini', { size, rounded: 'full' });
}

/**
 * Ilustrasi hero utama **Raka** di meja kost bersama rice cooker mengepul.
 */
export function createRakaHeroIllustration(
  options: { className?: string; eager?: boolean } | number = {},
): HTMLElement {
  const opts = typeof options === 'number' ? {} : options;
  const wrap = document.createElement('div');
  wrap.className =
    opts.className ?? 'editorial-img-frame aspect-[4/3] w-full rounded-2xl bg-emerald-50';
  const img = createEditorialImage({
    src: './illustrations/hero-raka-kost.webp',
    alt: 'Raka duduk di meja kost menikmati semangkok nasi hangat telur dadar dan kangkung di sebelah rice cooker yang mengepul',
    width: 720,
    height: 540,
    eager: opts.eager ?? true,
    className: 'h-full w-full object-cover',
  });
  wrap.appendChild(img);
  return wrap;
}

/**
 * 4 ilustrasi adegan editorial untuk kartu cerita **30 hari, 90 piring**.
 */
export function createStorySceneSvg(chapter: 1 | 2 | 3 | 4): HTMLElement {
  const scene = STORY_ASSET_MAP[chapter];
  const wrap = document.createElement('div');
  wrap.className = 'aspect-video w-full overflow-hidden bg-slate-100';
  const img = createEditorialImage({
    src: scene.src,
    alt: scene.alt,
    width: 640,
    height: 360,
    className:
      'h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]',
  });
  wrap.appendChild(img);
  return wrap;
}

/**
 * Ilustrasi hangat untuk panel kiri halaman Masuk (`masuk.html`).
 */
export function createLoginSceneIllustration(): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className =
    'aspect-video w-full overflow-hidden rounded-2xl border border-slate-700 bg-slate-800';
  const img = createEditorialImage({
    src: './illustrations/story-bab2.webp',
    alt: 'Rice cooker mengepul dengan tiga piring lauk seimbang di meja kayu kost',
    width: 640,
    height: 360,
    eager: true,
    className: 'h-full w-full object-cover',
  });
  wrap.appendChild(img);
  return wrap;
}

/**
 * Stempel bulat **"LULUS TANGGAL TUA"** untuk Rapor 90 Piring & Banner Stigma.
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
