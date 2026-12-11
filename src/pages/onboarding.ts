import '../styles/main.css';
import { ArrowLeft, ArrowRight } from 'lucide';
import {
  createBadge,
  createButton,
  createMiKritingIllustration,
  createSiNasiIllustration,
} from '../components';
import { COPY } from '../content/copy';
import { createEl, replaceContent } from '../lib/dom';

const ONBOARDING_DONE_KEY = 'ngekossehat:onboarding_done:v1';
const root = document.getElementById('app');
let currentIndex = 0;

function finishOnboarding(): void {
  try {
    window.localStorage.setItem(ONBOARDING_DONE_KEY, '1');
  } catch {
    // Abaikan bila localStorage tidak tersedia
  }
  window.location.href = '/masuk.html';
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
        className: 'min-h-11 px-3 text-sm font-bold text-slate-600 hover:text-slate-900',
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
            'mx-auto flex flex-col items-center justify-center rounded-3xl border-[1.5px] border-slate-900 bg-emerald-50 p-6',
          children: [
            createEl('p', {
              className:
                'mb-3 rounded-2xl border border-slate-900 bg-white px-4 py-2 text-center text-sm font-bold text-slate-900',
              text: slide.bubble,
            }),
            createSiNasiIllustration(128),
          ],
        })
      : currentIndex === 1
        ? createEl('div', {
            className:
              'mx-auto rounded-3xl border-[1.5px] border-slate-900 bg-white p-6 text-center sketch-card-emerald',
            children: [
              createEl('p', {
                className: 'text-3xl font-extrabold text-slate-900 tabular-nums',
                text: 'Rp25rb',
              }),
              createEl('div', {
                className: 'mt-4 grid grid-cols-3 gap-2',
                children: [
                  { label: 'Sarapan 25%', val: 'Rp6.250', bg: 'bg-amber-50 border-amber-300' },
                  { label: 'Siang 40%', val: 'Rp10.000', bg: 'bg-emerald-50 border-emerald-400' },
                  { label: 'Malam 35%', val: 'Rp8.750', bg: 'bg-sky-50 border-sky-300' },
                ].map((b) =>
                  createEl('div', {
                    className: `rounded-2xl border p-2.5 ${b.bg}`,
                    children: [
                      createEl('p', {
                        className: 'text-[10px] font-bold uppercase text-slate-600',
                        text: b.label,
                      }),
                      createEl('p', {
                        className: 'mt-1 text-sm font-extrabold text-slate-900 tabular-nums',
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
              'mx-auto flex items-center justify-center gap-4 rounded-3xl border-[1.5px] border-slate-900 bg-amber-50 p-6',
            children: [createMiKritingIllustration(92), createSiNasiIllustration(92)],
          });

  const dots = createEl('div', {
    className: 'mt-6 flex items-center justify-center gap-2',
    attrs: { 'aria-label': `Slide ${currentIndex + 1} dari ${slides.length}` },
    children: slides.map((_, idx) =>
      createEl('span', {
        className:
          idx === currentIndex
            ? 'h-2.5 w-7 rounded-full bg-emerald-700 transition-all'
            : 'h-2.5 w-2.5 rounded-full bg-slate-300',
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
        label: isLast ? 'Mulai Bab 1-ku' : 'Lanjut',
        variant: isLast ? 'accent' : 'primary',
        icon: ArrowRight,
        iconPosition: 'right',
        fullWidth: true,
        onClick: () => {
          if (isLast) {
            finishOnboarding();
          } else {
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
            className: 'mt-6 text-center text-3xl font-extrabold leading-tight text-slate-900',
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

renderSlide();
