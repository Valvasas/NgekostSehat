/**
 * Engine animasi ringan & aksesibel untuk NgekosSehat:
 * - Hormati `prefers-reduced-motion: reduce` pada setiap animasi JavaScript.
 * - Transisi cepat dengan kurva cubic-bezier ease-out agar responsif saat demo/presentasi.
 */

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Menginterpolasi angka numerik secara mulus (cubic ease-out) dengan `tabular-nums`.
 * Cocok untuk momen hitung IMT, BMR, TDEE, dan perubahan sisa budget.
 */
export function animateNumber(
  el: HTMLElement,
  from: number,
  to: number,
  format: (value: number) => string,
  durationMs = 240,
): void {
  if (prefersReducedMotion() || durationMs <= 0 || from === to) {
    el.textContent = format(to);
    return;
  }

  const startTime = performance.now();

  const tick = (now: number) => {
    const progress = Math.min(1, (now - startTime) / durationMs);
    // Ease-out cubic: mulai cepat, mendarat presisi
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = from + (to - from) * eased;
    el.textContent = format(current);

    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      el.textContent = format(to);
    }
  };

  window.requestAnimationFrame(tick);
}

/**
 * Memicu efek getar halus (`anim-shake` 190ms) pada container form/input yang gagal validasi.
 */
export function triggerErrorShake(el: HTMLElement | null): void {
  if (!el || prefersReducedMotion()) {
    return;
  }
  el.classList.remove('anim-shake');
  // Force reflow agar animasi dapat diputar ulang pada submit kedua
  void el.offsetWidth;
  el.classList.add('anim-shake');
}

/**
 * Memicu reveal sekali (one-shot) untuk elemen `.reveal-on-scroll` saat masuk viewport.
 */
export function initScrollReveals(scope: ParentNode = document): void {
  const targets = Array.from(scope.querySelectorAll<HTMLElement>('.reveal-on-scroll'));
  if (targets.length === 0) {
    return;
  }

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    for (const el of targets) {
      el.classList.add('is-visible');
    }
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
  );

  for (const el of targets) {
    observer.observe(el);
  }
}
