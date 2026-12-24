/** Convierte la respuesta de Sanity en tipos del dominio y completa lo que no se pide en los formularios. */
import { mergeTexts, type TextOverrides } from '../../../config/texts';
import type {
  AreaSlug,
  Audience,
  BoardPeriod,
  ClubEvent,
  EventCategory,
  Member,
  Metric,
  Partner,
  Photo,
  Project,
  ProjectStatus,
  Recruitment,
} from '@/types/domain';
import { createImageUrlBuilder, type SanityImageCrop, type SanityImageHotspot } from '@sanity/image-url';
import { clubPhotosOf } from '../albums';
import type { Content } from '../content';

type Maybe<T> = T | null;

interface RawPhoto {
  url: Maybe<string>;
  width: Maybe<number>;
  height: Maybe<number>;
  alt?: Maybe<string>;
}

interface RawPerson {
  firstNames: string;
  lastNames: string;
  faculty: string;
  career: string;
  otherCareer: Maybe<string>;
  role: 'activo' | 'graduado' | 'docente';
  linkedin: Maybe<string>;
  github: Maybe<string>;
  photo: Maybe<{ url: Maybe<string>; crop: Maybe<SanityImageCrop>; hotspot: Maybe<SanityImageHotspot> }>;
}

export interface RawContent {
  events: {
    createdAt: string;
    title: string;
    category: EventCategory;
    audience: Audience;
    startsAt: string;
    endsAt: string;
    place: string;
    summary: string;
    registrationUrl: Maybe<string>;
    image: Maybe<RawPhoto>;
    photos: Maybe<RawPhoto[]>;
  }[];
  projects: {
    title: string;
    areas: AreaSlug[];
    status: ProjectStatus;
    date: string;
    summary: string;
    about: string;
    team: string[];
    technologies: string[];
    images: Maybe<RawPhoto[]>;
    repoUrl: Maybe<string>;
    demoUrl: Maybe<string>;
  }[];
  people: RawPerson[];
  boards: { period: string; members: { role: string; person: Maybe<RawPerson> }[] }[];
  partners: { name: string; href: Maybe<string>; logo: Maybe<RawPhoto> }[];
  recruitment: Maybe<{ period: string; opensAt: string; closesAt: string; formUrl: Maybe<string> }>;
  metrics: Maybe<{ followers: string; members: string; events: string }>;
  texts: Maybe<TextOverrides>;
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

const toPhotos = (raw: Maybe<RawPhoto[]>, title: string, noun = 'foto') =>
  (raw ?? []).flatMap((item, index) => toPhoto(item, `${title}, ${noun} ${index + 1}`) ?? []);

const fullName = ({ firstNames, lastNames }: RawPerson) => `${firstNames.trim()} ${lastNames.trim()}`;

/** Retrato cuadrado que respeta el recorte elegido en Sanity. */
function toPortrait(person: RawPerson): Photo | undefined {
  const { photo } = person;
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
  return { src, width: PORTRAIT, height: PORTRAIT, alt: `Foto de ${fullName(person)}` };
}

const toProfile = (person: RawPerson) => {
  const photo = toPortrait(person);
  return {
    name: fullName(person),
    career: person.career === 'otra' ? (person.otherCareer ?? '') : person.career,
    faculty: person.faculty,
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

function adaptEvents(raw: RawContent): ClubEvent[] {
  // `/eventos/pasados` ya es una página del sitio.
  const slugs = uniqueSlugs(raw.events.map(({ title }) => title), ['pasados']);
  return raw.events.map(({ createdAt: _, image, photos, registrationUrl, ...event }, index) => {
    const main = toPhoto(image, `Imagen del evento «${event.title}»`);
    return {
      ...event,
      slug: slugs[index] as string,
      photos: toPhotos(photos, event.title),
      ...(main && { image: main }),
      ...(registrationUrl && { registrationUrl }),
    };
  });
}

/** Los más recientes primero, según su fecha. */
function adaptProjects(raw: RawContent): Project[] {
  const slugs = uniqueSlugs(raw.projects.map(({ title }) => title));
  return raw.projects
    .map(({ areas, about, date, images, repoUrl, demoUrl, ...project }, index) => {
      const [area, second, third] = areas as [AreaSlug, AreaSlug?, AreaSlug?];
      return {
        ...project,
        slug: slugs[index] as string,
        area,
        date: date.slice(0, 7),
        about: about.split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean),
        images: toPhotos(images, project.title, 'imagen'),
        ...(second && { alsoIn: third ? ([second, third] as [AreaSlug, AreaSlug]) : ([second] as [AreaSlug]) }),
        ...(repoUrl && { repoUrl }),
        ...(demoUrl && { demoUrl }),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

const adaptBoards = (raw: RawContent): BoardPeriod[] =>
  raw.boards
    .map(({ period, members }) => ({
      period: period.replace('-', '–'),
      members: members.flatMap(({ role, person }) => (person ? [{ role, ...toProfile(person) }] : [])),
    }))
    .sort((a, b) => b.period.localeCompare(a.period));

const adaptMembers = (raw: RawContent): Member[] =>
  // GROQ deja las tildes al final: «Álvarez» iría después de «Zambrano».
  [...raw.people]
    .sort((a, b) => `${a.lastNames} ${a.firstNames}`.localeCompare(`${b.lastNames} ${b.firstNames}`, 'es'))
    .filter(({ role }) => role !== 'docente')
    .map((person) => ({ ...toProfile(person), graduated: person.role === 'graduado' }));

function adaptRecruitment(raw: RawContent): Recruitment | undefined {
  if (!raw.recruitment) return undefined;
  const { formUrl, ...dates } = raw.recruitment;
  return { ...dates, ...(formUrl && { formUrl }) };
}

function adaptMetrics({ metrics }: RawContent): Metric[] | undefined {
  if (!metrics) return undefined;
  return [
    { value: metrics.followers, label: 'Seguidores en Instagram' },
    { value: metrics.members, label: 'Miembros y graduados' },
    { value: metrics.events, label: 'Eventos realizados' },
  ];
}

/** Sin `spare`, las fichas únicas son obligatorias. */
export function adaptContent(raw: RawContent, spare?: Pick<Content, 'recruitment' | 'metrics' | 'texts'>): Content {
  const recruitment = adaptRecruitment(raw) ?? spare?.recruitment;
  const metrics = adaptMetrics(raw) ?? spare?.metrics;
  if (!recruitment || !metrics) {
    const missing = Object.entries({ Convocatoria: recruitment, 'El club en cifras': metrics })
      .filter(([, value]) => !value)
      .map(([name]) => `«${name}»`);
    throw new Error(`Falta publicar en Sanity: ${missing.join(' y ')}.`);
  }

  const events = adaptEvents(raw);
  return {
    events,
    projects: adaptProjects(raw),
    members: adaptMembers(raw),
    boards: adaptBoards(raw),
    partners: raw.partners.map(({ name, href, logo }): Partner => {
      const photo = toPhoto(logo, name, 'png');
      return { name, ...(photo && { logo: photo }), ...(href && { href }) };
    }),
    recruitment,
    metrics,
    clubPhotos: clubPhotosOf(events),
    texts: !raw.texts && spare ? spare.texts : mergeTexts(raw.texts),
    // Las fotos del CMS son del club: no hay terceros a quienes dar crédito.
    creditedPhotos: [],
  };
}
