/** Figuras de `src/assets/puntos/`, generadas por scripts/dot-figures.mjs. */
const files = import.meta.glob<string>('../assets/puntos/*.png', {
  query: '?url',
  import: 'default',
  eager: true,
});

export type Figure =
  | 'tortuga'
  | 'ia'
  | 'datos'
  | 'agentes'
  | 'software'
  | 'cloud'
  | 'robotica'
  | 'investigacion'
  | 'eventos'
  | 'archivo'
  | 'proyectos'
  | 'galeria'
  | 'directiva'
  | 'miembros'
  | 'unirme'
  | 'alianza'
  | 'empresa'
  | 'ponente'
  | 'idea'
  | 'mision'
  | 'vision'
  | 'perdido';

export default Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').at(-1)?.replace('.png', ''), url]),
) as Record<Figure, string>;
