import { expect, test } from '@playwright/test';
import { collectErrors } from './helpers';

test('botones: la pulsación se anima', async ({ page }) => {
  await page.goto('/');
  const style = await page
    .locator('main a.bg-action')
    .first()
    .evaluate((element) => getComputedStyle(element).transitionProperty);
  expect(style).toContain('scale');
});

test('filtros en móvil: una fila deslizable que muestra la opción elegida', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/proyectos?area=investigacion');
  const row = page.locator('ciap-filter .options');
  expect((await row.boundingBox())?.height).toBeLessThan(70);
  const option = page.getByRole('radio', { name: 'Investigación' });
  await expect(option).toBeInViewport({ ratio: 1 });

  // Con teclado, la opción enfocada también queda a la vista.
  await option.focus();
  await page.keyboard.press('ArrowRight');
  const all = page.getByRole('radio', { name: 'Todos' });
  await expect(all).toBeFocused();
  await expect(all).toBeInViewport({ ratio: 1 });

  // Equivale a un zoom del 400 %: sin desplazamiento horizontal.
  await page.setViewportSize({ width: 320, height: 256 });
  expect(await row.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
});

test('filtros: aparición suave con ratón e inmediata con teclado', async ({ page }) => {
  await page.goto('/proyectos');
  const list = page.locator('#catalogo');
  await page.getByRole('radio', { name: 'Datos' }).click();
  await expect(list).toHaveAttribute('data-filtered', '');
  await page.keyboard.press('ArrowRight');
  await expect(list).not.toHaveAttribute('data-filtered', '');
});

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`cambio de página con movimiento "${motion}"`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.emulateMedia({ reducedMotion: motion });
    await page.addInitScript(() => {
      addEventListener('pagereveal', (event) => {
        sessionStorage.setItem('transition', String(Boolean(event.viewTransition)));
      });
    });
    await page.goto('/proyectos');
    await page.getByRole('link', { name: 'Asistente del campus' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Asistente del campus' })).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('transition')))
      .toBe(String(motion === 'no-preference'));
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: 'Proyectos del club' })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('movimiento reducido: la portada se muestra completa desde el inicio', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const running = await page.evaluate(
    () => document.getAnimations().filter((animation) => animation.playState === 'running').length,
  );
  expect(running).toBe(0);
});

test.describe('táctil', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('visor: deslizar cambia de foto y un gesto corto la devuelve', async ({ page }) => {
    await page.goto('/galeria#hackathon-2025');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Foto 1 de 3');
    const client = await page.context().newCDPSession(page);
    const swipe = async (distance: number, stepDelay: number) => {
      const box = await dialog.locator('img').boundingBox();
      if (!box) throw new Error('Sin foto');
      const y = box.y + box.height / 2;
      const x = box.x + box.width / 2;
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let step = 1; step <= 5; step += 1) {
        await page.waitForTimeout(stepDelay);
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: x + (distance * step) / 5, y }],
        });
      }
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await swipe(-120, 10);
    await expect(dialog).toContainText('Foto 2 de 3');
    await swipe(120, 10);
    await expect(dialog).toContainText('Foto 1 de 3');
    await swipe(-40, 60);
    await expect(dialog).toContainText('Foto 1 de 3');
    await expect(dialog.locator('img')).toHaveCSS('transform', 'none');
  });
});
