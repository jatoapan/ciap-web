/**
 * Movimiento de las páginas: entrada de las secciones y conteo de las cifras. Sin JavaScript o con movimiento reducido todo queda visible.
 */
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const HIDDEN = 'por-entrar';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const entrances: Record<string, { from: Keyframe; duration: number }> = {
  rise: { from: { opacity: 0, transform: 'translateY(28px)' }, duration: 600 },
  side: { from: { opacity: 0, transform: 'translateX(36px)' }, duration: 550 },
  open: { from: { clipPath: 'inset(0 0 100% 0)' }, duration: 850 },
};

function revealOnScroll() {
  const pending = new Map<HTMLElement, { kind: string; delay: number }>();
  const add = (element: HTMLElement, kind = 'rise', delay = 0) => {
    // Lo que ya se ve al cargar no se esconde.
    if (element.getBoundingClientRect().top < innerHeight) return;
    element.classList.add(HIDDEN);
    pending.set(element, { kind, delay });
  };
  for (const element of document.querySelectorAll<HTMLElement>('[data-reveal]'))
    add(element, element.dataset['reveal']);
  for (const group of document.querySelectorAll<HTMLElement>('[data-reveal-items]'))
    [...group.children].forEach((item, index) =>
      add(item as HTMLElement, group.dataset['revealItems'], index * 70),
    );

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries)
        if (isIntersecting) show(target as HTMLElement, true);
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  const show = (element: HTMLElement, animated: boolean) => {
    const item = pending.get(element);
    if (!item) return;
    pending.delete(element);
    observer.unobserve(element);
    element.classList.remove(HIDDEN);
    const entrance = entrances[item.kind];
    if (!animated || !entrance || reduced.matches) return;
    element.animate([entrance.from, {}], {
      duration: entrance.duration,
      delay: item.delay,
      easing: EASE_OUT,
      fill: 'backwards',
    });
  };
  pending.forEach((_, element) => observer.observe(element));
  // Con teclado el contenido enfocado aparece al instante.
  document.addEventListener('focusin', ({ target }) => {
    for (const element of [...pending.keys()])
      if (element.contains(target as Node)) show(element, false);
  });
}

function countUp() {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const final = target.textContent ?? '';
      const [, before = '', digits = '', after = ''] = /^(\D*)([\d.]+)(.*)$/.exec(final) ?? [];
      const decimals = digits.split('.')[1]?.length ?? 0;
      if (!digits) continue;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, now - start) / 1100);
        const value = Number(digits) * (1 - (1 - t) ** 4);
        target.textContent = t < 1 ? `${before}${value.toFixed(decimals)}${after}` : final;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  });
  document.querySelectorAll('[data-count]').forEach((element) => observer.observe(element));
}

if (!reduced.matches) {
  revealOnScroll();
  countUp();
}
