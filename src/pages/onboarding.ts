import '../styles/main.css';
import { ArrowLeft, ArrowRight, Moon, Sun, Sunrise } from 'lucide';
import {
  createBadge,
  createButton,
  createMiKritingIllustration,
  createSiNasiIllustration,
  createStorySceneSvg,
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

function renderSlide(): void {
  if (!root) return;
  const slides = COPY.onboarding.slides;
  const slide = slides[currentIndex];
  if (!slide) return;

  const topBar = createEl('div', {
    className: 'flex items-center justify-between',
    children: [
      createBadge(slide.step, 'emerald'),
      createEl('button', {
        className:
          'ui-tactile min-h-11 px-3 text-sm font-bold text-slate-600 hover:text-slate-900 cursor-pointer',
        attrs: { type: 'button' },
        text: COPY.actions.skip,
        on: { click: finishOnboarding },
      }),
    ],
  });

  const illustrationBox =
    currentIndex === 0
      ? createEl('div', {
          className:
            'anim-hero-1 editorial-dots mx-auto flex flex-col items-center justify-center rounded-3xl border-[1.5px] border-slate-900 bg-emerald-50 p-6',
          children: [
            createEl('p', {
              className:
                'mb-4 rounded-2xl border-[1.5px] border-slate-900 bg-white px-4 py-2 text-center text-sm font-bold text-slate-900 shadow-[2px_2px_0_0_#0f172a]',
              text: slide.bubble,
            }),
            createSiNasiIllustration(156),
          ],
        })
      : currentIndex === 1
        ? createEl('div', {
            className:
              'anim-hero-1 sketch-card-emerald mx-auto rounded-3xl bg-white p-5 text-center',
            children: [
              createEl('div', {
                className: 'editorial-img-frame mb-4 aspect-video w-full rounded-2xl bg-emerald-50',
                children: [createStorySceneSvg(2)],
              }),
              createEl('p', {
                className: 'text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums',
                text: 'Rp25rb',
              }),
              createEl('p', {
                className: 'mt-0.5 font-hand text-2xl font-bold text-emerald-700',
                text: slide.bubble,
              }),
              createEl('div', {
                className: 'mt-4 grid grid-cols-3 gap-2',
                children: [
                  {
                    label: 'Sarapan 25%',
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
                        children: [createLucideIcon(b.icon, { size: 15 })],
                      }),
                      createEl('p', {
                        className: 'mt-1.5 text-[10px] font-bold text-slate-600',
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
          })
        : createEl('div', {
            className:
              'anim-hero-1 editorial-dots relative mx-auto rounded-3xl border-[1.5px] border-slate-900 bg-amber-50 p-6',
            children: [
              createEl('div', {
                className: 'flex items-center justify-center gap-4',
                children: [createMiKritingIllustration(118), createSiNasiIllustration(118)],
              }),
              createEl('p', {
                className:
                  'mt-4 rounded-2xl border-[1.5px] border-slate-900 bg-white px-4 py-2 text-center text-xs font-bold text-slate-900 shadow-[2px_2px_0_0_#0f172a]',
                text: slide.bubble,
              }),
            ],
          });

  const dots = createEl('div', {
    className: 'mt-6 flex items-center justify-center gap-2',
    attrs: { 'aria-label': `Slide ${currentIndex + 1} dari ${slides.length}` },
    children: slides.map((_, idx) =>
      createEl('span', {
        className:
          'h-2.5 rounded-full transition-all duration-150 ' +
          (idx === currentIndex ? 'w-7 bg-emerald-700' : 'w-2.5 bg-slate-300'),
      }),
    ),
  });

  const isLast = currentIndex === slides.length - 1;
  const navButtons = createEl('div', {
    className: 'mt-6 flex items-center gap-3',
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

  const card = createEl('div', {
    className: 'mx-auto flex min-h-screen max-w-md flex-col justify-between px-5 py-6',
    children: [
      topBar,
      createEl('div', {
        className: 'my-auto py-6',
        children: [
          illustrationBox,
          createEl('h1', {
            className:
              'mt-6 text-center text-3xl font-extrabold leading-tight tracking-tight text-slate-900',
            text: slide.title,
          }),
          createEl('p', {
            className: 'mt-3 text-center text-sm leading-relaxed text-slate-600',
            text: slide.desc,
          }),
          dots,
        ],
      }),
      navButtons,
    ],
  });

  replaceContent(root, [card]);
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
