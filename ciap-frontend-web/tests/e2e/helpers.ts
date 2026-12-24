import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const viewports = [
  [1920, 1080],
  [1440, 900],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [375, 812],
  [360, 800],
  // Equivale a 1280px con zoom del 400 % (WCAG 1.4.10).
  [320, 256],
] as const;

export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

export async function expectNoAxeViolations(page: Page) {
  // El contraste se mide con el contenido ya quieto.
  await page.evaluate(() =>
    Promise.allSettled(document.getAnimations().map((animation) => animation.finished)),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(violations).toEqual([]);
}

export async function expectNoOverflow(page: Page) {
  // Se compara con <body>: `clientWidth` incluye el hueco de `scrollbar-gutter`.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.body.offsetWidth,
  );
  expect(overflow).toBe(0);

  // Un título puede salirse de su columna sin que la página se desborde.
  const clipped = await page.evaluate(() =>
    [...document.querySelectorAll('h1, h2, h3, .type-h1, .type-h2')]
      .filter((element) => element.scrollWidth > element.clientWidth + 1)
      .filter((element) => !element.classList.contains('sr-only'))
      .map((element) => element.textContent),
  );
  expect(clipped).toEqual([]);
}

/** Baja por la página para que entre todo el contenido y vuelve arriba, ya quieto. */
export async function revealAll(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
      scrollTo(0, y);
      // Dos cuadros: los observadores solo avisan cuando la página se dibuja.
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 20))));
    }
    scrollTo(0, 0);
  });
  await expect(page.locator('.por-entrar')).toHaveCount(0);
  await page.evaluate(() =>
    Promise.allSettled(document.getAnimations().map((animation) => animation.finished)),
  );
}
