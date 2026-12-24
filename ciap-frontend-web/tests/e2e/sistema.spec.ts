import { expect, test } from '@playwright/test';
import { collectErrors, expectNoAxeViolations, expectNoOverflow, viewports } from './helpers';

for (const [width, height] of viewports) {
  test(`/sistema a ${width}px: sin desborde, sin errores y sin violaciones de axe`, async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width, height });
    await page.goto('/sistema');
    await page.evaluate(() => document.fonts.ready);
    await expectNoOverflow(page);
    await expectNoAxeViolations(page);
    expect(errors).toEqual([]);
  });
}

test('pestañas: flechas, Inicio y Fin mueven foco y selección', async ({ page }) => {
  await page.goto('/sistema');
  const active = page.getByRole('tab', { name: 'Miembros activos' });
  const alumni = page.getByRole('tab', { name: 'Graduados y alumni' });

  await active.focus();
  await page.keyboard.press('ArrowRight');
  await expect(alumni).toBeFocused();
  await expect(alumni).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('Aún no hay perfiles')).toBeVisible();
  await expect(page.getByText('Contenido de miembros activos.')).toBeHidden();

  await page.keyboard.press('Home');
  await expect(active).toBeFocused();
  await page.keyboard.press('End');
  await expect(alumni).toBeFocused();
});

test('filtros: teclado, combinación, estado vacío y URL', async ({ page }) => {
  await page.goto('/sistema');
  const area = page.getByRole('group', { name: 'Área' });
  const career = page.getByRole('group', { name: 'Carrera' });
  const rows = page.locator('#lista li:visible');
  await expect(rows).toHaveCount(3);

  await area.getByRole('radio', { name: 'Todas' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(area.getByRole('radio', { name: 'IA y machine learning' })).toBeChecked();
  await expect(rows).toHaveCount(2);
  await expect(page).toHaveURL(/area=ia/);
  await expect(page.getByRole('status').filter({ hasText: '2 resultados' })).toBeAttached();

  await career.getByRole('radio', { name: 'Ciencia de datos' }).check();
  await expect(rows).toHaveCount(0);
  await expect(page.getByText('Sin resultados')).toBeVisible();

  await page.goto('/sistema?area=datos&career=datos');
  await expect(rows).toHaveCount(1);
});

test('foco visible en botones, tarjetas y filtros', async ({ page }) => {
  await page.goto('/sistema');
  const outline = (selector: string) =>
    page.locator(selector).first().evaluate((element) => getComputedStyle(element).outlineStyle);

  await page.keyboard.press('Tab');
  expect(await outline('a:focus-visible')).toBe('solid');

  await page.locator('.card-link').first().focus();
  expect(await outline('.card:has(:focus-visible)')).toBe('solid');

  await page.locator('ciap-filter input').first().focus();
  expect(await outline('.option:has(:focus-visible)')).toBe('solid');
});

test('sin JavaScript se ve todo el contenido y se ocultan los controles inertes', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/sistema');
  await expect(page.getByText('Contenido de miembros activos.')).toBeVisible();
  await expect(page.getByText('Aún no hay perfiles')).toBeVisible();
  await expect(page.locator('#lista li:visible')).toHaveCount(3);
  await expect(page.locator('[data-requires-js]:visible')).toHaveCount(0);
  await context.close();
});

test('movimiento reducido anula las transiciones', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/sistema');
  const duration = await page
    .locator('main a')
    .first()
    .evaluate((element) => Math.max(...getComputedStyle(element).transitionDuration.split(',').map(parseFloat)));
  expect(duration).toBeLessThan(0.001);
});
