/** Convierte la respuesta de Sanity en tipos del dominio y completa lo que no se pide en los formularios. */
import type {
  Album,
  AlbumCategory,
  AreaSlug,
  BoardPeriod,
  ClubEvent,
  EventMode,
  EventType,
  Member,
  Partner,
  Photo,
  Project,
} from '@/types/domain';
import { createImageUrlBuilder, type SanityImageCrop, type SanityImageHotspot } from '@sanity/image-url';
import type { Content } from '../content';

type Maybe<T> = T | null;

interface RawPhoto {
  url: Maybe<string>;
  width: Maybe<number>;
  height: Maybe<number>;
  alt?: Maybe<string>;
}

interface RawPerson {
  name: string;
  career: string;
  group: 'activo' | 'graduado' | 'docente';
  linkedin: Maybe<string>;
  github: Maybe<string>;
  photo: Maybe<{ url: Maybe<string>; crop: Maybe<SanityImageCrop>; hotspot: Maybe<SanityImageHotspot> }>;
}

export interface RawContent {
  events: {
    _id: string;
    title: string;
    type: EventType;
    mode: EventMode;
    startsAt: string;
    endsAt: string;
    place: Maybe<string>;
    summary: string;
    registrationUrl: Maybe<string>;
    image: Maybe<RawPhoto>;
  }[];
  albums: { title: string; category: AlbumCategory; year: number; event: Maybe<string>; photos: Maybe<RawPhoto[]> }[];
  projects: {
    title: string;
    area: AreaSlug;
    summary: string;
    problem: string;
    solution: string[];
    authors: string[];
    alsoIn: Maybe<AreaSlug[]>;
    technologies: Maybe<string[]>;
    repoUrl: Maybe<string>;
    demoUrl: Maybe<string>;
    image: Maybe<RawPhoto>;
  }[];
  people: RawPerson[];
  boards: { period: string; members: { role: string; person: Maybe<RawPerson> }[] }[];
  partners: { name: string; logo: Maybe<RawPhoto> }[];
  recruitment: Maybe<{ period: string; opensAt: string; closesAt: string; formUrl: Maybe<string> }>;
  home: Maybe<{ followers: string; people: string; activities: string; photos: Maybe<RawPhoto[]> }>;
  about: Maybe<{ mission: string; vision: string; history: { period: string; title: string; description: string }[] }>;
}

const MAX_WIDTH = 2000;
const PORTRAIT = 512;

/** `undefined` si la foto se quedó sin archivo. `format` evita originales que `sharp` no lee. */
function toPhoto(raw: Maybe<RawPhoto>, fallbackAlt: string, format: 'jpg' | 'png' = 'jpg'): Photo | undefined {
  if (!raw?.url || !raw.width || !raw.height) return undefined;
  const width = Math.min(raw.width, MAX_WIDTH);
  return {
    src: `${raw.url}?w=${width}&fit=max&fm=${format}`,
    width,
    height: Math.round((raw.height * width) / raw.width),
    alt: raw.alt?.trim() || fallbackAlt,
  };
}

const toPhotos = (raw: Maybe<RawPhoto[]>, title: string) =>
  (raw ?? []).flatMap((item, index) => toPhoto(item, `${title}, foto ${index + 1}`) ?? []);

/** Retrato cuadrado que respeta el recorte elegido en Sanity. */
function toPortrait({ name, photo }: RawPerson): Photo | undefined {
  if (!photo?.url) return undefined;
  const [, projectId = '', dataset = ''] = /\/images\/([^/]+)\/([^/]+)\//.exec(photo.url) ?? [];
  const src = createImageUrlBuilder({ projectId, dataset })
    .image({
      asset: { url: photo.url },
      ...(photo.crop && { crop: photo.crop }),
      ...(photo.hotspot && { hotspot: photo.hotspot }),
    })
    .size(PORTRAIT, PORTRAIT)
    .fit('crop')
    .format('jpg')
    .url();
  return { src, width: PORTRAIT, height: PORTRAIT, alt: `Foto de ${name}` };
}

const toProfile = (person: RawPerson) => {
  const photo = toPortrait(person);
  return {
    name: person.name,
    career: person.career,
    ...(photo && { photo }),
    ...(person.linkedin && { linkedin: person.linkedin }),
    ...(person.github && { github: person.github }),
  };
};

export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Direcciones a partir de los títulos, en orden de creación. Si dos coinciden,
 * la segunda termina en `-2`; así la primera conserva la suya.
 */
export function uniqueSlugs(titles: string[], reserved: string[] = []): string[] {
  const used = new Set(reserved);
  return titles.map((title) => {
    const base = slugify(title) || 'sin-titulo';
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    used.add(slug);
    return slug;
  });
}

function adaptEvents(raw: RawContent, albumOf: Map<string, string>): ClubEvent[] {
  // `/eventos/pasados` ya es una página del sitio.
  const slugs = uniqueSlugs(raw.events.map(({ title }) => title), ['pasados']);
  return raw.events.map(({ _id, title, type, mode, startsAt, endsAt, place, summary, registrationUrl, image }, index) => {
    const photo = toPhoto(image, `Imagen del evento «${title}»`);
    const album = albumOf.get(_id);
    return {
      slug: slugs[index] as string,
      title,
      type,
      mode,
      startsAt,
      endsAt,
      summary,
      ...(mode !== 'virtual' && place && { place }),
      ...(photo && { image: photo }),
      ...(album && { album }),
      ...(registrationUrl && { registrationUrl }),
    };
  });
}

/** Los más recientes primero; los tres primeros salen en la portada. */
function adaptProjects(raw: RawContent): Project[] {
  const slugs = uniqueSlugs(raw.projects.map(({ title }) => title));
  return raw.projects
    .map(({ title, area, summary, problem, solution, authors, alsoIn, technologies, repoUrl, demoUrl, image }, index) => {
      const photo = toPhoto(image, `Imagen del proyecto «${title}»`);
      if (!photo) throw new Error(`El proyecto «${title}» no tiene imagen en Sanity.`);
      const [second, third] = (alsoIn ?? []).filter((other) => other !== area);
      return {
        slug: slugs[index] as string,
        title,
        area,
        summary,
        problem,
        solution,
        authors,
        technologies: technologies ?? [],
        image: photo,
        featured: index >= raw.projects.length - 3,
        ...(second && { alsoIn: third ? ([second, third] as [AreaSlug, AreaSlug]) : ([second] as [AreaSlug]) }),
        ...(repoUrl && { repoUrl }),
        ...(demoUrl && { demoUrl }),
      };
    })
    .reverse();
}

const adaptBoards = (raw: RawContent): BoardPeriod[] =>
  raw.boards
    .map(({ period, members }) => ({
      period: period.replace('-', '–'),
      members: members.flatMap(({ role, person }) => (person ? [{ role, ...toProfile(person) }] : [])),
    }))
    .sort((a, b) => b.period.localeCompare(a.period));

const adaptMembers = (raw: RawContent): Member[] =>
  raw.people
    .filter(({ group }) => group !== 'docente')
    .map((person) => ({ ...toProfile(person), graduated: person.group === 'graduado' }));

export function adaptContent(raw: RawContent): Content {
  const { recruitment, home, about } = raw;
  if (!recruitment || !home || !about) {
    const missing = Object.entries({ Convocatoria: recruitment, Portada: home, Nosotros: about })
      .filter(([, value]) => !value)
      .map(([name]) => `«${name}»`);
    throw new Error(`Falta publicar en Sanity: ${missing.join(', ')}.`);
  }

  const albumSlugs = uniqueSlugs(raw.albums.map(({ title }) => title));
  const albumOf = new Map<string, string>();
  const albums: Album[] = raw.albums.map(({ title, category, year, event, photos }, index) => {
    const slug = albumSlugs[index] as string;
    if (event && !albumOf.has(event)) albumOf.set(event, slug);
    return { slug, title, category, year, photos: toPhotos(photos, title) };
  });

  return {
    events: adaptEvents(raw, albumOf),
    albums: albums.filter(({ photos }) => photos.length > 0).sort((a, b) => b.year - a.year),
    projects: adaptProjects(raw),
    members: adaptMembers(raw),
    boards: adaptBoards(raw),
    partners: raw.partners.map(({ name, logo }): Partner => {
      const photo = toPhoto(logo, name, 'png');
      return { name, ...(photo && { logo: photo }) };
    }),
    recruitment: {
      period: recruitment.period,
      opensAt: recruitment.opensAt,
      closesAt: recruitment.closesAt,
      ...(recruitment.formUrl && { formUrl: recruitment.formUrl }),
    },
    metrics: [
      { value: home.followers, label: 'Seguidores en Instagram' },
      { value: home.people, label: 'Miembros y graduados' },
      { value: home.activities, label: 'Talleres y proyectos' },
    ],
    clubPhotos: toPhotos(home.photos, 'Vida en el club'),
    profile: about,
    // Las fotos del CMS son del club: no hay terceros a quienes dar crédito.
    creditedPhotos: [],
  };
}
