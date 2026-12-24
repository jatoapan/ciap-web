import { evaluate, parse } from 'groq-js';
import { describe, expect, it } from 'vitest';
import * as options from '../../../ciap-cms/schemas/options';
import { areas } from '../../src/config/club';
import { adaptContent, uniqueSlugs, type RawContent } from '../../src/lib/data/sanity/adapter';
import { mixContent } from '../../src/lib/data/sanity/mix';
import { contentQuery } from '../../src/lib/data/sanity/query';
import { defaultTexts } from '../../src/config/texts';
import { albumsOf, clubPhotosOf } from '../../src/lib/data/albums';
import { audiences, eventCategories, projectStatuses } from '../../src/lib/labels';
import { dataset } from './sanity.fixture';

/** Ejecuta la consulta real contra documentos de prueba, sin conexión. */
const query = async (docs: object[]) =>
  (await (await evaluate(parse(contentQuery), { dataset: docs })).get()) as RawContent;
const load = async (docs: object[] = dataset) => adaptContent(await query(docs));

describe('contenido de Sanity', () => {
  it('crea direcciones únicas y no pisa la página de eventos pasados', async () => {
    const { events } = await load();
    expect(events.map(({ slug }) => slug)).toEqual(['taller-de-vision', 'taller-de-vision-2', 'pasados-2', 'feria']);
    expect(uniqueSlugs(['¿Qué es IA?', '¡¡!!'])).toEqual(['que-es-ia', 'sin-titulo']);
  });

  it('arma la galería con las fotos de los eventos y omite lo que falta', async () => {
    const { events, clubPhotos } = await load();
    expect(events[0]?.image).toMatchObject({ alt: 'Personas en un aula', width: 359, height: 642 });
    expect(events[0]?.photos.map(({ alt }) => alt)).toEqual(['Taller de Visión, foto 1', 'Taller de Visión, foto 2']);
    expect(events[2]).not.toHaveProperty('image');
    expect(albumsOf(events).map(({ slug, year, photos }) => [slug, year, photos.length])).toEqual([
      ['feria', '2026', 1],
      ['taller-de-vision', '2026', 2],
    ]);
    // Con pocas fotos se muestran dos, para que la fila quede llena.
    expect(clubPhotos).toHaveLength(2);
    expect(clubPhotosOf(events.map((item) => ({ ...item, photos: item.photos.flatMap((photo) => [photo, photo, photo]) })))).toHaveLength(5);
  });

  it('ordena los proyectos por fecha y separa sus áreas y párrafos', async () => {
    const { projects } = await load();
    expect(projects.map(({ slug, date }) => [slug, date])).toEqual([
      ['proyecto-dos', '2026-11'],
      ['proyecto-cuatro', '2026-07'],
      ['proyecto-tres', '2026-02'],
      ['proyecto-uno', '2025-05'],
    ]);
    expect(projects[1]).toMatchObject({ area: 'robotica', alsoIn: ['cloud', 'software'] });
    expect(projects[3]).not.toHaveProperty('alsoIn');
    expect(projects[3]).toMatchObject({ images: [], about: ['Problema de prueba.', 'Solución de prueba.'] });
  });

  it('usa los textos del editor y conserva los originales si faltan', async () => {
    const { texts } = await load();
    expect(texts.about).toMatchObject({ mission: 'Misión propia.', vision: defaultTexts.about.vision, history: defaultTexts.about.history });
    expect(texts.contact).toMatchObject({ email: 'ciap@espol.edu.ec', github: 'https://github.com/example' });
    expect((await load(dataset.filter(({ _id }) => _id !== 'texts'))).texts).toEqual(defaultTexts);
  });

  it('separa miembros, graduados y docentes', async () => {
    const { members, boards } = await load();
    expect(members.map(({ name, graduated }) => [name, graduated])).toEqual([['Zoe Álvarez Prueba', false], ['Beto Prueba', true]]);
    expect(members.map(({ career }) => career)).toEqual(['Computación', 'Física']);
    expect(boards.map(({ period }) => period)).toEqual(['2026–2027', '2025–2026']);
    expect(boards[0]?.members.map(({ role, name }) => [role, name])).toEqual([['Tutor', 'Docente Prueba'], ['Presidente', 'Zoe Álvarez Prueba']]);
    expect(members[0]?.photo?.src).toMatch(/^https:\/\/cdn\.sanity\.io\/images\/3do82whm\/next\/.*rect=.*w=512&h=512/);
  });

  it('avisa qué ficha única falta publicar', async () => {
    const docs = dataset.filter(({ _id }) => _id !== 'recruitment' && _id !== 'metrics');
    await expect(load(docs)).rejects.toThrow('Falta publicar en Sanity: «Convocatoria» y «El club en cifras».');
  });

  it('acepta un CMS recién creado, solo con las fichas únicas', async () => {
    const content = await load(dataset.filter(({ _id }) => ['recruitment', 'metrics'].includes(_id)));
    expect(content).toMatchObject({ events: [], projects: [], members: [], boards: [], partners: [] });
  });
});

describe('modo mixto', () => {
  const now = new Date('2027-06-01T12:00:00Z');
  const only = (...ids: string[]) => dataset.filter(({ _id }) => ids.includes(_id) || _id.startsWith('image-'));
  /** Ejemplos: los mismos documentos con otros títulos. */
  const examples = async () => {
    const content = await load();
    const rename = <T extends { slug: string }>(list: T[]) => list.map((item) => ({ ...item, slug: `ejemplo-${item.slug}` }));
    return { ...content, events: rename(content.events), projects: rename(content.projects), creditedPhotos: content.clubPhotos };
  };
  const mix = async (...ids: string[]) => mixContent(await query(only(...ids)), await examples(), now);
  const slugs = (list: { slug: string }[]) => list.map(({ slug }) => slug);

  it('sin nada publicado muestra todos los ejemplos', async () => {
    const { content, pending } = await mix();
    expect(content).toEqual(expect.objectContaining({ projects: (await examples()).projects, boards: (await examples()).boards }));
    expect(content.events).toHaveLength(4);
    expect(pending).toHaveLength(10);
  });

  it('lo publicado reemplaza los ejemplos solo de su sección', async () => {
    const { content, pending } = await mix('p1', 'm1', 'metrics');
    expect(slugs(content.projects)).toEqual(['proyecto-uno']);
    expect(content.members.map(({ name }) => name)).toEqual(['Zoe Álvarez Prueba', 'Beto Prueba']);
    expect(content.events).toHaveLength(4);
    expect(pending).toEqual(['Próximos eventos', 'Eventos pasados', 'Graduados', 'Directivas', 'Aliados', 'Vida en el club', 'Convocatoria']);
  });

  it('separa la agenda de los eventos pasados', async () => {
    const past = { ...dataset.find(({ _id }) => _id === 'e1'), _createdAt: '2027-01-01T00:00:00Z' };
    const added = mixContent(await query([...only(), past]), await examples(), now).content;
    expect(slugs(added.events)).toEqual(['taller-de-vision', 'ejemplo-taller-de-vision-2', 'ejemplo-pasados-2']);
    const announced = (await mix('e2')).content;
    expect(slugs(announced.events)).toEqual(['taller-de-vision', 'ejemplo-taller-de-vision', 'ejemplo-feria']);
  });

  it('cuando termina un evento anunciado, la agenda no vuelve a los ejemplos', async () => {
    const later = new Date('2028-03-20T12:00:00Z');
    const { content, pending } = mixContent(await query(only('e2')), await examples(), later);
    expect(slugs(content.events)).toEqual(['taller-de-vision']);
    expect(pending).not.toContain('Próximos eventos');
  });

  it('con todo publicado no queda ningún ejemplo', async () => {
    const { content, pending } = mixContent(await query(dataset), await examples(), now);
    expect(pending).toEqual([]);
    expect(content).toEqual(await load());
  });
});

it('las listas del editor coinciden con las de la web', () => {
  const values = (list: { value: string }[]) => list.map(({ value }) => value).sort();
  expect(values(options.areas)).toEqual(areas.map(({ slug }) => slug).sort());
  expect(values(options.eventCategories)).toEqual(Object.keys(eventCategories).sort());
  expect(values(options.audiences)).toEqual(Object.keys(audiences).sort());
  expect(values(options.projectStatuses)).toEqual(Object.keys(projectStatuses).sort());
});

it('cada carrera pertenece a su facultad y «Otra» sirve para todas', () => {
  expect(options.isCareerOf('Computación', 'FIEC')).toBe(true);
  expect(options.isCareerOf('Computación', 'FCV')).toBe(false);
  expect(options.isCareerOf('otra', 'FCV')).toBe(true);
});
