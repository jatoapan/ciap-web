import { expect, test } from '@playwright/test';
import { collectErrors, expectNoAxeViolations, expectNoOverflow, revealAll, viewports } from './helpers';

for (const [width, height] of viewports) {
  test(`portada a ${width}px`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => Promise.allSettled(document.getAnimations().map((animation) => animation.finished)));
    await page.screenshot({ path: `../docs/audits/rediseno-9/inicio-${width}.png` });

    // Recorre la página para cargar las imágenes diferidas y la isla.
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
        .toBeGreaterThan(0);
    }
    await revealAll(page);
    // `overflow: hidden` de la tarjeta escondería un contenido que se sale.
    const escaped = await page.locator('main .card').evaluateAll((cards) =>
      cards.flatMap((card) => {
        const right = card.getBoundingClientRect().right;
        return [...card.querySelectorAll('span, p, h3')]
          .filter((item) => item.getBoundingClientRect().right > right)
          .map((item) => item.textContent);
      }),
    );
    expect(escaped).toEqual([]);
    await expectNoOverflow(page);
    await expectNoAxeViolations(page);
    if (height > 500) {
      await page.evaluate(() => Promise.allSettled(document.getAnimations().map((animation) => animation.finished)));
      await page.screenshot({ path: `../docs/audits/rediseno-9/completa-${width}.png`, fullPage: true });
    }
    expect(errors).toEqual([]);
  });
}

test('el botón principal cambia con la convocatoria', async ({ page }) => {
  const actions = page.locator('header .bar, main .hero').getByRole('link', { name: 'Unirme al club' });
  const events = page.locator('header .bar, main .hero').getByRole('link', { name: 'Próximos eventos' });
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [date, open] of [['2027-01-10', false], ['2027-05-05', true], ['2027-05-20', false]] as const) {
    await page.clock.setFixedTime(new Date(`${date}T12:00:00-05:00`));
    await page.goto('/');
    await expect(actions).toHaveCount(open ? 2 : 0);
    await expect(events).toHaveCount(open ? 0 : 2);
  }
  await expect(page.locator('main .hero').getByRole('link', { name: 'Ver proyectos', exact: true })).toHaveAttribute('href', '/proyectos');
});

test('áreas: siete piezas que llevan a sus proyectos', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('#areas').getByRole('link');
  await expect(links).toHaveCount(7);
  await expect(links.nth(1)).toHaveAttribute('href', '/proyectos?area=datos');
  await links.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#catalogo article:visible')).toHaveCount(1);
});

test('áreas: el dibujo se traza al entrar y la señal circula al señalarlo', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const tile = page.locator('#areas .ia');
  const animation = (selector: string) =>
    tile.locator(selector).first().evaluate((element) => getComputedStyle(element).animationName);
  await tile.scrollIntoViewIfNeeded();
  await expect(tile).not.toHaveClass(/por-entrar/);
  expect(await animation('.trace')).toContain('draw');
  expect(await animation('.pop')).toContain('pop');
  expect(await animation('.signal')).toBe('none');
  await tile.hover();
  expect(await animation('.signal')).toContain('travel');
});

test('eventos: muestra tres próximos y cambia a pasados cuando vencen', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Próximos eventos', level: 2 })).toBeVisible();
  await expect(page.locator('[data-upcoming] li:visible')).toHaveCount(3);
  await expect(page.locator('[data-past]')).toBeHidden();

  await page.clock.setFixedTime(new Date('2027-05-15T12:00:00-05:00'));
  await page.reload();
  await expect(page.locator('[data-upcoming] li:visible')).toHaveCount(2);

  await page.clock.setFixedTime(new Date('2030-01-01T12:00:00-05:00'));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Últimos eventos' })).toBeVisible();
  await expect(page.locator('[data-past] li:visible')).toHaveCount(3);
  await expect(page.locator('[data-past]').getByText('Finalizado')).toHaveCount(3);
  await expect(page.locator('[data-upcoming]')).toBeHidden();
  await page
    .locator('[data-past]')
    .screenshot({ path: '../docs/audits/rediseno-9/eventos-pasados.png' });
});

test('las escenas generadas con IA se rotulan', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#vida-en-el-club')).toContainText('generadas con IA');
});

test('sin JavaScript las áreas se leen como lista y no quedan pestañas inertes', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('tab')).toHaveCount(0);
  await expect(page.locator('#areas li:visible')).toHaveCount(7);
  await context.close();
});

test('movimiento: los puntos cambian de figura, las secciones entran y las cifras terminan bien', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const board = page.locator('main .hero ciap-dots');
  await expect(board).toHaveAttribute('data-current', '0');
  await page.locator('main .hero').getByRole('link', { name: 'Datos' }).hover();
  await expect(board).toHaveAttribute('data-current', '2');
  await page.locator('main .hero').getByRole('link', { name: 'Cloud' }).focus();
  await expect(board).toHaveAttribute('data-current', '5');
  await page.locator('main .hero').getByRole('link', { name: 'Ver proyectos' }).focus();
  await page.mouse.move(300, 300);
  await expect(board).toHaveAttribute('data-current', '0');

  // Un enlace que aún no ha entrado se ve en cuanto recibe el foco.
  const link = page.locator('#proyectos .card-link').last();
  await expect(page.locator('#proyectos .por-entrar').last()).toBeAttached();
  await link.focus();
  await expect(page.locator('.por-entrar').filter({ has: link })).toHaveCount(0);

  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator('[data-count]')).toHaveText(['+1.7K', '+40', '+25']);
});

test('movimiento reducido: nada se oculta y la figura aparece entera', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('.por-entrar')).toHaveCount(0);
  // Sin animación, el tablero no cambia entre dos momentos seguidos.
  const canvas = page.locator('main .hero canvas');
  await expect(page.locator('main .hero ciap-dots')).toHaveAttribute('data-current', '0');
  await page.waitForTimeout(200);
  const pixels = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  const before = await pixels();
  await page.mouse.move(1100, 400);
  await page.waitForTimeout(200);
  expect(await pixels()).toBe(before);
});

test('créditos: cada foto enlaza su autoría y licencia', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/creditos');
  const items = page.locator('main li');
  await expect(items).toHaveCount(8);
  await expect(page.locator('main li a')).toHaveCount(16);
  await expectNoOverflow(page);
  await expectNoAxeViolations(page);
  expect(errors).toEqual([]);
});
