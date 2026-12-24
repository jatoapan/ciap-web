import { evaluate, parse } from 'groq-js';
import { describe, expect, it } from 'vitest';
import * as options from '../../../ciap-cms/schemas/options';
import { areas } from '../../src/config/club';
import { adaptContent, uniqueSlugs, type RawContent } from '../../src/lib/data/sanity/adapter';
import { contentQuery } from '../../src/lib/data/sanity/query';
import { albumCategories, eventModes, eventTypes } from '../../src/lib/labels';
import { dataset } from './sanity.fixture';

/** Ejecuta la consulta real contra documentos de prueba, sin conexión. */
const load = async (docs: object[] = dataset) =>
  adaptContent((await (await evaluate(parse(contentQuery), { dataset: docs })).get()) as RawContent);

describe('contenido de Sanity', () => {
  it('crea direcciones únicas y no pisa la página de eventos pasados', async () => {
    const { events } = await load();
    expect(events.map(({ slug }) => slug)).toEqual(['taller-de-vision', 'taller-de-vision-2', 'pasados-2']);
    expect(uniqueSlugs(['¿Qué es IA?', '¡¡!!'])).toEqual(['que-es-ia', 'sin-titulo']);
  });

  it('une cada evento con su álbum y omite lo que falta', async () => {
    const { events, albums } = await load();
    expect(events[0]).toMatchObject({ album: 'fotos-del-taller', image: { alt: 'Personas en un aula', width: 359, height: 642 } });
    expect(events[1]).not.toHaveProperty('place');
    expect(events[2]).not.toHaveProperty('image');
    expect(albums.map(({ slug }) => slug)).toEqual(['fotos-del-taller']);
    expect(albums[0]?.photos.map(({ alt }) => alt)).toEqual(['Fotos del taller, foto 1', 'Fotos del taller, foto 2']);
  });

  it('ordena los proyectos y destaca los tres más recientes', async () => {
    const { projects } = await load();
    expect(projects.map(({ slug, featured }) => [slug, featured])).toEqual([
      ['proyecto-cuatro', true],
      ['proyecto-tres', true],
      ['proyecto-dos', true],
      ['proyecto-uno', false],
    ]);
    expect(projects[2]?.alsoIn).toEqual(['datos']);
    expect(projects[3]?.technologies).toEqual([]);
  });

  it('separa miembros, graduados y docentes', async () => {
    const { members, boards } = await load();
    expect(members.map(({ name, graduated }) => [name, graduated])).toEqual([['Ana Prueba', false], ['Beto Prueba', true]]);
    expect(boards.map(({ period }) => period)).toEqual(['2026–2027', '2025–2026']);
    expect(boards[0]?.members.map(({ role, name }) => [role, name])).toEqual([['Tutor', 'Docente Prueba'], ['Presidente', 'Ana Prueba']]);
    expect(members[0]?.photo?.src).toMatch(/^https:\/\/cdn\.sanity\.io\/images\/3do82whm\/next\/.*rect=.*w=512&h=512/);
  });

  it('avisa qué ficha única falta publicar', async () => {
    const docs = dataset.filter(({ _id }) => _id !== 'home' && _id !== 'about');
    await expect(load(docs)).rejects.toThrow('Falta publicar en Sanity: «Portada», «Nosotros».');
  });

  it('acepta un CMS recién creado, solo con las fichas únicas', async () => {
    const content = await load(dataset.filter(({ _id }) => ['recruitment', 'home', 'about'].includes(_id)));
    expect(content).toMatchObject({ events: [], projects: [], albums: [], members: [], boards: [], partners: [] });
  });
});

it('las listas del editor coinciden con las de la web', () => {
  const values = (list: { value: string }[]) => list.map(({ value }) => value).sort();
  expect(values(options.areas)).toEqual(areas.map(({ slug }) => slug).sort());
  expect(values(options.eventTypes)).toEqual(Object.keys(eventTypes).sort());
  expect(values(options.eventModes)).toEqual(Object.keys(eventModes).sort());
  expect(values(options.albumCategories)).toEqual(Object.keys(albumCategories).sort());
});
