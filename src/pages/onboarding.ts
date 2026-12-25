import '../styles/main.css';
import { ArrowLeft, ArrowRight, Moon, Sun, Sunrise } from 'lucide';
import {
  attach3DTilt,
  createBadge,
  createButton,
  createMiKritingIllustration,
  createSiNasiIllustration,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, createLucideIcon, replaceContent } from '../lib/dom';
import { navigateTo, safeStorageSet } from '../lib/storage';

const ONBOARDING_DONE_KEY = 'ngekossehat:onboarding_done:v1';
const root = document.getElementById('app');
let currentIndex = 0;

function finishOnboarding(): void {
  safeStorageSet(ONBOARDING_DONE_KEY, '1', 'local');
  navigateTo('./masuk.html');
}

function buildVisualStage(index: number, bubble: string): HTMLElement {
  const stageCard =
    index === 0
      ? createEl('div', {
          className:
            'anim-hero-1 sketch-card-emerald mx-auto flex w-full max-w-sm flex-col items-center justify-center rounded-3xl bg-white p-6 text-center',
          children: [
            createEl('p', {
              className:
                'mb-4 rounded-2xl border-[1.5px] border-slate-900 bg-emerald-50 px-4 py-2 text-sm font-bold text-slate-900',
              text: bubble,
            }),
            createSiNasiIllustration(132),
            createEl('p', {
              className: 'mt-3 font-hand text-2xl font-bold text-emerald-800',
              text: '“Sarapan, siang, malam — beres.”',
            }),
          ],
        })
      : index === 1
        ? createEl('div', {
            className:
              'anim-hero-1 receipt-ticket mx-auto w-full max-w-sm overflow-hidden rounded-3xl bg-white text-center',
            children: [
              createEl('div', {
                className:
                  'bg-slate-900 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.1em] text-emerald-300',
                text: 'ALOKASI OTOMATIS · 3 PIRING',
              }),
              createEl('div', {
                className: 'p-5',
                children: [
                  createEl('p', {
                    className: 'text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums',
                    text: 'Rp25rb',
                  }),
                  createEl('p', {
                    className: 'mt-1 font-hand text-2xl font-bold text-emerald-800',
                    text: bubble,
                  }),
                  createEl('div', {
                    className: 'mt-4 grid grid-cols-3 gap-2',
                    children: [
                      {
                        label: 'Pagi 25%',
                        val: 'Rp6.250',
                        bg: 'bg-amber-50 border-amber-300',
                        icon: Sunrise,
                      },
                      {
                        label: 'Siang 40%',
                        val: 'Rp10.000',
                        bg: 'bg-emerald-50 border-emerald-400',
                        icon: Sun,
                      },
                      {
                        label: 'Malam 35%',
                        val: 'Rp8.750',
                        bg: 'bg-sky-50 border-sky-300',
                        icon: Moon,
                      },
                    ].map((b) =>
                      createEl('div', {
                        className: `rounded-2xl border-[1.5px] p-2.5 ${b.bg}`,
                        children: [
                          createEl('div', {
                            className:
                              'mx-auto flex h-8 w-8 items-center justify-center rounded-full border border-slate-900 bg-white text-slate-900',
                            children: [createLucideIcon(b.icon, { size: 16 })],
                          }),
                          createEl('p', {
                            className: 'mt-1.5 text-[10px] font-bold text-slate-700',
                            text: b.label,
                          }),
                          createEl('p', {
                            className: 'mt-0.5 text-xs font-extrabold text-slate-900 tabular-nums',
                            text: b.val,
                          }),
                        ],
                      }),
                    ),
                  }),
                ],
              }),
              createEl('div', { className: 'receipt-perforation-oat -mb-px' }),
            ],
          })
        : createEl('div', {
            className:
              'anim-hero-1 sketch-card-amber mx-auto w-full max-w-sm rounded-3xl bg-white p-6 text-center',
            children: [
              createEl('p', {
                className: 'text-[11px] font-bold uppercase tracking-[0.08em] text-amber-800',
                text: 'Mi Kriting vs Si Nasi',
              }),
              createEl('div', {
                className: 'mt-3 flex items-center justify-center gap-4',
                children: [createMiKritingIllustration(94), createSiNasiIllustration(94)],
              }),
              createEl('p', {
                className:
                  'mt-4 rounded-2xl border-[1.5px] border-slate-900 bg-amber-50 px-4 py-2.5 text-xs font-bold text-slate-900',
                text: bubble,
              }),
            ],
          });

  attach3DTilt(stageCard, 4);

  return createEl('div', {
    className:
      'perspective-stage flex flex-col items-center justify-center bg-[#F2EDE4] p-5 sm:p-8 lg:min-h-[470px] lg:border-r lg:border-[#E4DDD0]',
    children: [stageCard],
  });
}

function renderSlide(): void {
  if (!root) return;
  const slides = COPY.onboarding.slides;
  const slide = slides[currentIndex];
  if (!slide) return;

  const isLast = currentIndex === slides.length - 1;

  const brandPill = createEl('a', {
    className: 'inline-flex min-h-11 items-center gap-2',
    attrs: { href: './index.html' },
    children: [
      createSiNasiIllustration(30),
      createEl('span', {
        className: 'text-base font-extrabold tracking-tight text-slate-900',
        text: COPY.brand.name,
      }),
    ],
  });

  const skipBtn = createEl('button', {
    className:
      'ui-tactile inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-bold text-slate-600 hover:bg-[#F2EDE4] hover:text-slate-900 cursor-pointer',
    attrs: { type: 'button' },
    text: COPY.actions.skip,
    on: { click: finishOnboarding },
  });

  // Top bar ringkas di mobile (< lg)
  const mobileTopBar = createEl('div', {
    className:
      'flex items-center justify-between border-b border-[#E4DDD0] bg-[#FAF8F5] px-4 py-2 lg:hidden',
    children: [brandPill, skipBtn],
  });

  const dots = createEl('div', {
    className: 'mt-6 flex items-center justify-center gap-2 lg:justify-start',
    attrs: { role: 'tablist', 'aria-label': `Slide ${currentIndex + 1} dari ${slides.length}` },
    children: slides.map((s, idx) =>
      createEl('button', {
        className:
          'ui-tactile h-2.5 rounded-full transition-all duration-150 cursor-pointer ' +
          (idx === currentIndex ? 'w-8 bg-emerald-700' : 'w-2.5 bg-[#D6CFC2] hover:bg-slate-400'),
        attrs: {
          type: 'button',
          role: 'tab',
          'aria-selected': String(idx === currentIndex),
          'aria-label': `Buka ${s.step}`,
        },
        on: {
          click: () => {
            currentIndex = idx;
            renderSlide();
          },
        },
      }),
    ),
  });

  const navButtons = createEl('div', {
    className: 'mt-7 flex items-center gap-3',
    children: [
      currentIndex > 0
        ? createButton({
            label: 'Kembali',
            variant: 'secondary',
            icon: ArrowLeft,
            onClick: () => {
              currentIndex -= 1;
              renderSlide();
            },
          })
        : null,
      createButton({
        label: isLast ? 'Mulai bab 1-ku' : 'Lanjut',
        variant: isLast ? 'accent' : 'primary',
        icon: ArrowRight,
        iconPosition: 'right',
        fullWidth: true,
        onClick: () => {
          if (isLast) finishOnboarding();
          else {
            currentIndex += 1;
            renderSlide();
          }
        },
      }),
    ],
  });

  const rightStoryCol = createEl('div', {
    className: 'flex flex-1 flex-col justify-between bg-white p-5 sm:p-8 lg:p-10',
    children: [
      createEl('div', {
        className: 'hidden items-center justify-between lg:flex',
        children: [
          createBadge(slide.step, 'emerald'),
          createEl('button', {
            className:
              'ui-tactile inline-flex min-h-10 items-center rounded-xl px-3 text-xs font-bold text-slate-600 hover:bg-[#FAF8F5] hover:text-slate-900 cursor-pointer',
            attrs: { type: 'button' },
            text: COPY.actions.skip,
            on: { click: finishOnboarding },
          }),
        ],
      }),
      createEl('div', {
        className: 'my-auto py-3 text-center lg:py-6 lg:text-left',
        children: [
          createEl('div', {
            className: 'mb-3 flex justify-center lg:hidden',
            children: [createBadge(slide.step, 'emerald')],
          }),
          createEl('h1', {
            className:
              'text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-[2rem]',
            text: slide.title,
          }),
          createEl('p', {
            className:
              'mx-auto mt-3 max-w-[46ch] text-sm leading-relaxed text-slate-600 sm:text-[0.9375rem] lg:mx-0',
            text: slide.desc,
          }),
          dots,
        ],
      }),
      createEl('div', {
        children: [
          navButtons,
          createEl('p', {
            className: 'mt-3 hidden text-[11px] font-medium text-slate-500 lg:block',
            text: 'Tip: pakai tombol panah kiri / kanan di keyboard untuk pindah bab.',
          }),
        ],
      }),
    ],
  });

  const desktopHeader = createEl('div', {
    className: 'mx-auto mb-4 hidden w-full max-w-4xl items-center justify-between lg:flex',
    children: [
      createEl('a', {
        className: 'inline-flex min-h-11 items-center gap-2',
        attrs: { href: './index.html' },
        children: [
          createSiNasiIllustration(32),
          createEl('span', {
            className: 'text-lg font-extrabold tracking-tight text-slate-900',
            text: COPY.brand.name,
          }),
        ],
      }),
      createEl('span', {
        className: 'text-xs font-semibold text-slate-600',
        text: COPY.brand.subTagline,
      }),
    ],
  });

  const bookStage = createEl('div', {
    className:
      'flex flex-1 flex-col overflow-hidden bg-white lg:mx-auto lg:w-full lg:max-w-4xl lg:flex-none lg:grid lg:grid-cols-2 lg:rounded-3xl lg:border-[1.5px] lg:border-slate-900 lg:shadow-[5px_5px_0_0_#0F172A]',
    children: [buildVisualStage(currentIndex, slide.bubble), rightStoryCol],
  });

  const pageShell = createEl('main', {
    className:
      'paper-grain flex min-h-[100dvh] flex-col lg:items-center lg:justify-center lg:px-6 lg:py-10',
    children: [mobileTopBar, desktopHeader, bookStage],
  });

  replaceContent(root, [pageShell]);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' && currentIndex < COPY.onboarding.slides.length - 1) {
    currentIndex += 1;
    renderSlide();
  } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
    currentIndex -= 1;
    renderSlide();
  }
});

renderSlide();
