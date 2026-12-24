import { expect, test } from '@playwright/test';
import { collectErrors, expectNoAxeViolations, expectNoOverflow, viewports } from './helpers';

const shots = '../docs/audits/rediseno-9';

for (const [width, height] of viewports) {
  test(`layout a ${width}px`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width, height });
    await page.goto('/directiva');
    await page.evaluate(() => document.fonts.ready);
    await expectNoOverflow(page);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${shots}/layout-${width}.png`, fullPage: true });

    if (width >= 1024) {
      await page.locator('header summary', { hasText: 'Eventos' }).click();
    } else {
      await page.getByRole('button', { name: 'Abrir menú' }).click();
    }
    await page.waitForTimeout(350);
    await expectNoOverflow(page);
    await expectNoAxeViolations(page);
    await page.screenshot({ path: `${shots}/menu-${width}.png` });
    expect(errors).toEqual([]);
  });
}

test('el contenido no supera 1240px y comparte margen con el navbar', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/miembros');
  const bar = await page.locator('header .bar').boundingBox();
  const title = await page.locator('h1').boundingBox();
  expect(bar!.width).toBeCloseTo(1240, 0);
  expect(title!.x).toBeCloseTo(bar!.x, 0);
});

test.describe('escritorio', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('desplegable con teclado: abre, recorre, Escape devuelve el foco y Tab lo cierra', async ({
    page,
  }) => {
    await page.goto('/');
    const summary = page.locator('header summary', { hasText: 'Nosotros' });
    const link = page.locator('header').getByRole('link', { name: 'Directiva' });

    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(link).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(link).toBeHidden();
    await expect(summary).toBeFocused();

    await page.keyboard.press('Space');
    await expect(link).toBeVisible();
    for (let i = 0; i < 4; i += 1) await page.keyboard.press('Tab');
    await expect(link).toBeHidden();
    await expect(page.locator('header').getByRole('link', { name: 'Proyectos' })).toBeFocused();
  });

  test('solo hay un desplegable abierto y se cierra al pulsar fuera', async ({ page }) => {
    await page.goto('/');
    const open = page.locator('header details[open]');
    await page.locator('header summary', { hasText: 'Nosotros' }).click();
    await page.locator('header summary', { hasText: 'Eventos' }).click();
    await expect(open).toHaveCount(1);
    await expect(open).toContainText('Galería');
    await page.mouse.click(640, 600);
    await expect(open).toHaveCount(0);
  });

  test('estado activo en enlace, grupo y ruta más específica', async ({ page }) => {
    await page.goto('/eventos/pasados');
    const header = page.locator('header');
    await expect(header.locator('summary.is-active')).toContainText('Eventos');
    await expect(header.locator('details [aria-current]')).toContainText('Eventos pasados');
    await page.goto('/contacto');
    await expect(header.locator('.nav-item[aria-current="page"]')).toHaveText('Contacto');
  });

  test('al bajar, el menú se recoge en una cápsula y al subir se abre', async ({ page }) => {
    await page.goto('/');
    const width = async () => Math.round((await page.locator('header .bar').boundingBox())!.width);
    const open = await width();
    await page.evaluate(() => scrollTo(0, 900));
    await expect.poll(width).toBeLessThan(open);
    await page.evaluate(() => scrollTo(0, 0));
    await expect.poll(width).toBe(open);
  });

  test('enlace para saltar al contenido', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Ir al contenido' });
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('#contenido')).toBeFocused();
  });

  test('el navbar no cambia de posición entre páginas', async ({ page }) => {
    const box = async (path: string) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      return page.locator('header').getByRole('link', { name: 'Contacto' }).boundingBox();
    };
    expect(await box('/contacto')).toEqual(await box('/'));
  });
});

test.describe('móvil', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('menú: foco dentro, Escape devuelve el foco, clic fuera y navegación', async ({ page }) => {
    await page.goto('/');
    const open = page.getByRole('button', { name: 'Abrir menú' });
    const dialog = page.getByRole('dialog', { name: 'Menú' });

    await open.tap();
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cerrar menú' })).toBeFocused();
    for (let i = 0; i < 30; i += 1) {
      await page.keyboard.press('Tab');
      const outside = await page.evaluate(() => {
        const element = document.activeElement;
        return element !== document.body && !element?.closest('dialog');
      });
      expect(outside).toBe(false);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();

    await open.tap();
    await page.touchscreen.tap(2, 400);
    await expect(dialog).toBeHidden();

    await open.tap();
    await dialog.getByRole('link', { name: 'Proyectos' }).tap();
    await expect(page).toHaveURL(/\/proyectos/);
    await expect(dialog).toBeHidden();
  });

  test('se cierra al ensanchar la pantalla', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir menú' }).tap();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  });
});

test('sin JavaScript: desplegables y enlace al menú del pie', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/');
  await page.locator('header summary', { hasText: 'Nosotros' }).click();
  await expect(page.locator('header').getByRole('link', { name: 'Miembros' })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('header').getByRole('link', { name: 'Menú', exact: true })).toBeVisible();
  await expect(page.locator('header button:visible')).toHaveCount(0);
  await context.close();
});

test('todos los enlaces internos responden y las páginas tienen SEO básico', async ({ page }) => {
  await page.goto('/');
  const paths = await page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]:not([href^="/_astro/"])')].map((a) => a.pathname),
    ),
  ]);
  expect(paths.length).toBeGreaterThanOrEqual(11);
  const titles = new Set<string>();
  for (const path of paths) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('h1'), path).toHaveCount(1);
    await expect(page.locator('meta[name="description"]'), path).toHaveAttribute('content', /.{10,}/);
    // Con datos mock no se indexa nada.
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute('content', 'noindex');
    titles.add(await page.title());
  }
  expect(titles.size).toBe(paths.length);
  expect(paths).not.toContain('/blog');
  expect((await page.goto('/no-existe'))?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No encontramos esa página');
  for (const asset of ['/favicon.png', '/og.png', '/robots.txt']) {
    expect((await page.request.get(asset)).status(), asset).toBe(200);
  }
});
