import { expect, test } from '@playwright/test';
import { collectErrors, expectNoAxeViolations, expectNoOverflow, revealAll, viewports } from './helpers';

const pages = {
  nosotros: '/nosotros',
  directiva: '/directiva',
  miembros: '/miembros',
  eventos: '/eventos',
  'eventos-pasados': '/eventos/pasados',
  'evento-detalle': '/eventos/taller-de-agentes',
  'evento-pasado': '/eventos/hackathon-2025',
  'evento-sin-imagen': '/eventos/hackathon-de-ia',
  proyectos: '/proyectos',
  'proyecto-detalle': '/proyectos/asistente-del-campus',
  'proyecto-sin-imagen': '/proyectos/panel-de-despliegues',
  galeria: '/galeria',
  unirme: '/unirme',
  contacto: '/contacto',
};
const shots = '../docs/audits/rediseno-9';

// De tres en tres anchos: los nueve juntos rozaban el límite de 30 s por prueba.
const groups = [0, 3, 6].map((from) => viewports.slice(from, from + 3));

for (const [name, path] of Object.entries(pages)) {
  for (const group of groups) test(`${name} a ${group.map(([width]) => width).join(', ')}px`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(path);
    for (const [width, height] of group) {
      await page.setViewportSize({ width, height });
      for (const image of await page.locator('main img:visible').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
          .toBeGreaterThan(0);
      }
      await revealAll(page);
      await expectNoOverflow(page);
      await expectNoAxeViolations(page);
      if ([1440, 768, 390].includes(width)) {
        await page.screenshot({ path: `${shots}/${name}-${width}.png`, fullPage: true });
      }
    }
    expect(errors).toEqual([]);
  });
}

test('miembros: se filtran por carrera y no muestran área', async ({ page }) => {
  await page.goto('/miembros');
  const list = page.locator('#lista-activos');
  const panel = page.getByRole('tabpanel');
  await expect(list.getByRole('article')).toHaveCount(8);
  await expect(panel.getByRole('radio', { name: 'IA', exact: true })).toHaveCount(0);
  await panel.getByRole('radio', { name: 'Mecatrónica' }).check();
  await expect(list.getByRole('article')).toHaveCount(1);
  await page.getByRole('tab', { name: /Graduados/ }).click();
  await expect(page.locator('#lista-graduados').getByRole('article')).toHaveCount(4);
});

test('directiva: el acordeón se abre con teclado y deja un periodo abierto', async ({ page }) => {
  await page.goto('/directiva');
  await expect(page.getByRole('article')).toHaveCount(5);
  const first = page.locator('main summary').first();
  await first.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main details[open]')).toHaveCount(1);
  await expect(page.locator('main details[open] .avatar:visible').first()).toBeVisible();
  await expect(page.locator('main details[open]').getByRole('article')).toHaveCount(5);
  await page.locator('main summary').nth(1).click();
  await expect(page.locator('main details[open]')).toHaveCount(1);
});

test('eventos: filtro por categoría, varios días y agenda vencida', async ({ page }) => {
  await page.goto('/eventos');
  const rows = page.locator('#agenda > [data-ends]:visible');
  await expect(rows).toHaveCount(3);
  // Solo salen las categorías que tienen algún evento.
  await expect(page.getByRole('radio')).toHaveCount(4);
  await page.getByRole('radio', { name: 'Hackathon o concurso' }).check();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('hasta el 6 de junio');
  await expect(rows).toContainText('Comunidad ESPOL');
  await page.goto('/eventos/hackathon-de-ia');
  await expect(page.getByText('Del 4 al 6 de junio de 2027')).toBeVisible();
  // Sin enlace de registro no hay botón.
  await expect(page.getByRole('link', { name: 'Registrarme' })).toHaveCount(0);
  await page.goto('/eventos/taller-de-agentes');
  await expect(page.getByRole('link', { name: 'Registrarme' })).toBeVisible();

  await page.clock.setFixedTime(new Date('2030-01-01T12:00:00-05:00'));
  await page.goto('/eventos');
  await expect(rows).toHaveCount(0);
  await expect(page.getByText('No hay eventos programados')).toBeVisible();
  await page.goto('/eventos/taller-de-agentes');
  await expect(page.getByText('Finalizado')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Registrarme' })).toBeHidden();
});

test('eventos pasados: filtro por año y las fotos se abren sin salir de la página', async ({ page }) => {
  await page.goto('/eventos/pasados');
  await expect(page.locator('#archivo article')).toHaveCount(6);
  await page.getByRole('radio', { name: '2025' }).check();
  await expect(page.locator('#archivo article:visible')).toHaveCount(2);
  await page.getByRole('link', { name: 'Ver fotos (3)' }).click();
  await expect(page).toHaveURL(/\/eventos\/pasados.*#hackathon-2025/);
  await expect(page.getByRole('dialog', { name: 'Álbum: Hackathon interno' })).toBeVisible();
});

test('evento: sus fotos se amplían en la misma página, desde la que se elige', async ({ page }) => {
  await page.goto('/eventos/hackathon-2025');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  const dialog = page.getByRole('dialog');
  const second = page.locator('#fotos a[data-album]').nth(1);
  await second.click();
  await expect(dialog).toContainText('Foto 2 de 3');
  await page.keyboard.press('Escape');
  await expect(second).toBeFocused();

  // Con una sola foto no hay carrusel.
  await page.goto('/eventos/vision-en-produccion');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await page.locator('main a[data-album]').click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button')).toHaveCount(1);
  await expectNoAxeViolations(page);
});

test('portada, nosotros, convocatoria y proyecto: las fotos se amplían', async ({ page }) => {
  for (const path of ['/', '/nosotros', '/unirme', '/proyectos/uso-de-biblioteca']) {
    await page.goto(path);
    const photo = page.locator('main a[data-album]').last();
    await photo.scrollIntoViewIfNeeded();
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
    await photo.click();
    await expect(page.getByRole('dialog').locator('img'), path).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${path}/?#`));
  }
});

test('proyectos: todos van en tarjetas, también en la portada', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#proyectos article.card')).toHaveCount(3);
  await page.goto('/proyectos');
  await expect(page.locator('#catalogo article.card')).toHaveCount(5);
});

test('cierres: el texto no queda sobre el dibujo', async ({ page }) => {
  for (const path of ['/directiva', '/miembros', '/eventos/pasados', '/proyectos', '/galeria', '/unirme', '/contacto']) {
    await page.goto(path);
    for (const width of [768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const gap = await page.locator('aside.close').evaluate((panel) => {
        const figure = panel.querySelector('.figure')!.getBoundingClientRect().left;
        const texts = [...panel.querySelectorAll('h2, p, a')].map((text) => text.getBoundingClientRect().right);
        return figure - Math.max(...texts);
      });
      expect(gap, `${path} a ${width}px`).toBeGreaterThanOrEqual(0);
    }
  }
});

test('menú: un evento pasado marca «Eventos pasados»', async ({ page }) => {
  const current = page.locator('footer [aria-current]');
  await page.goto('/eventos/hackathon-2025');
  await expect(current).toHaveText('Eventos pasados');
  await page.goto('/eventos/taller-de-agentes');
  await expect(current).toHaveText('Próximos eventos');
});

test('galería: el álbum enlaza a su evento', async ({ page }) => {
  await page.goto('/galeria#hackathon-2025');
  await page.getByRole('dialog').getByRole('link', { name: 'Ver el evento' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Hackathon interno' })).toBeVisible();
});

test('proyectos: el filtro llega desde la portada por la URL', async ({ page }) => {
  await page.goto('/proyectos?area=datos');
  await expect(page.locator('#catalogo article:visible')).toHaveCount(1);
  await expect(page.locator('#catalogo')).toContainText('Uso de biblioteca');
  // Un proyecto sale en su área principal y en las secundarias.
  await page.getByRole('radio', { name: 'IA', exact: true }).check();
  await expect(page.locator('#catalogo article:visible')).toHaveCount(3);
  await page.getByRole('radio', { name: 'Robótica' }).check();
  await expect(page.getByText('Aún no hay proyectos en esta área')).toBeVisible();
});

test('galería: visor con teclado, foco y dirección', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/galeria');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  const link = page.locator('a[data-album="hackathon-2025"]');
  const dialog = page.getByRole('dialog');
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Foto 1 de 3');
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toContainText('Foto 2 de 3');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toContainText('Foto 3 de 3');
  await dialog.getByRole('button', { name: 'Foto siguiente' }).click();
  await expect(dialog).toContainText('Foto 1 de 3');
  await expectNoAxeViolations(page);
  await page.screenshot({ path: `${shots}/visor-1440.png` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/visor-390.png` });
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(link).toBeFocused();
  await expect.poll(() => new URL(page.url()).hash).toBe('');
});

test('galería: botones, arrastre y título de la tira', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/galeria');
  const name = page.locator('ciap-strip .name');
  await expect(name).toHaveText('Construye tu primer agente');
  await page.getByRole('button', { name: 'Álbum siguiente' }).click();
  await expect(name).toHaveText('Recorrido por los laboratorios');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);

  // Arrastrar mueve la tira y no abre el álbum; un clic sí.
  const box = (await page.locator('a[data-album="visita-fiec"]').boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 100, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 500, y, { steps: 8 });
  await page.mouse.up();
  await expect(name).toHaveText('Construye tu primer agente');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.locator('a[data-album="primer-agente"]').click();
  await expect(page.getByRole('dialog', { name: 'Álbum: Construye tu primer agente' })).toBeVisible();
});

test('galería: en el teléfono, el álbum con foco queda a la vista', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/galeria');
  const albums = page.locator('a[data-album]');
  await page.getByRole('radio', { name: 'Todos' }).last().focus();
  for (let index = 0; index < (await albums.count()); index += 1) {
    await page.keyboard.press('Tab');
    await expect(albums.nth(index)).toBeFocused();
    await expect(albums.nth(index)).toBeInViewport({ ratio: 0.9 });
  }
});

test('demostración del asistente: responde y cambia la ruta', async ({ page }) => {
  await page.goto('/proyectos/asistente-del-campus');
  const log = page.getByRole('log');
  const route = page.locator('[data-route]');
  const before = await route.getAttribute('d');
  await page.getByRole('button', { name: '¿Dónde puedo comer cerca?' }).click();
  await page.getByRole('button', { name: '¿Qué laboratorio está libre?' }).focus();
  await page.keyboard.press('Enter');
  await expect(log).toContainText('El laboratorio de ejemplo 2');
  await expect(log.locator('p')).toHaveCount(2);
  expect(await route.getAttribute('d')).not.toBe(before);
});

test('galería: categoría y año se combinan', async ({ page }) => {
  await page.goto('/galeria');
  const albums = page.locator('#albumes a[data-album]:visible');
  await expect(albums).toHaveCount(4);
  await page.getByRole('radio', { name: '2026' }).check();
  await expect(albums).toHaveCount(2);
  await page.getByRole('radio', { name: 'Hackathon o concurso' }).check();
  await expect(page.getByText('No hay álbumes con esos filtros')).toBeVisible();
});

test('convocatoria: antes, durante y después de las fechas', async ({ page }) => {
  const apply = page.getByRole('link', { name: 'Postular por correo' });
  const visit = async (date: string) => {
    await page.clock.setFixedTime(new Date(`${date}T12:00:00-05:00`));
    await page.goto('/unirme');
  };
  await visit('2027-01-10');
  await expect(page.getByText('La convocatoria abre el lunes, 3 de mayo de 2027')).toBeVisible();
  await expect(apply).toBeHidden();
  await visit('2027-05-05');
  await expect(page.getByText('Convocatoria abierta, periodo')).toBeVisible();
  await expect(apply).toBeVisible();
  await page.screenshot({ path: `${shots}/unirme-abierta.png` });
  await visit('2027-05-16');
  await expect(page.getByText('Convocatoria cerrada')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Pedir que me avisen' })).toBeVisible();
  await expect(apply).toBeHidden();
  await expectNoAxeViolations(page);
});
