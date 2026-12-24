/** Único punto de acceso a datos para páginas y layouts. */
import { areas } from '@/config/club';
import { siteSettings } from '@/config/site';
import { DATA_SOURCE, SANITY_PROJECT_ID } from 'astro:env/server';
import type { SocialLink } from '@/types/domain';
import { albumsOf } from './albums';
import type { Content } from './content';
import { resolveDataSource } from './source';

const source = resolveDataSource({ DATA_SOURCE, SANITY_PROJECT_ID });

/** Con datos de ejemplo, aunque sean pocos, la web no se ofrece a los buscadores. */
export const usesMockData = source !== 'sanity';

async function load(): Promise<Content> {
  if (source === 'sanity') return (await import('./sanity')).loadSanity();
  const { mockContent } = await import('@/mocks');
  return source === 'mock' ? mockContent : (await import('./sanity')).loadMixed(mockContent);
}

let cached: Promise<Content> | undefined;

/** Una lectura por compilación. En desarrollo se repite, para ver los cambios al recargar. */
const content = () => (import.meta.env.DEV ? load() : (cached ??= load()));
const read = async <K extends keyof Content>(key: K): Promise<Content[K]> => (await content())[key];

// Fijo en el código: cambia muy poco y el diseño depende de ello.
export const getAreas = async () => areas;

export const getTexts = () => read('texts');

const socialLabels: Record<SocialLink['name'], string> = {
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  github: 'GitHub',
  tiktok: 'TikTok',
  linktree: 'Linktree',
};
/** Datos fijos del club con el correo y las redes que se editan. Una red sin enlace no sale. */
export const getSiteSettings = async () => {
  const { contact } = await getTexts();
  const names = Object.keys(socialLabels) as SocialLink['name'][];
  return {
    ...siteSettings,
    email: contact.email,
    social: names.flatMap((name) => (contact[name] ? [{ name, label: socialLabels[name], href: contact[name] }] : [])),
  };
};

export const getMetrics = () => read('metrics');
export const getProjects = () => read('projects');
/** Los tres más recientes. */
export const getFeaturedProjects = async () =>
  (await getProjects()).slice(0, 3);
export const getEvents = () => read('events');
export const getClubPhotos = () => read('clubPhotos');
export const getPartners = () => read('partners');
export const getBoards = () => read('boards');
export const getMembers = () => read('members');
export const getAlbums = async () => albumsOf(await getEvents());
export const getRecruitment = () => read('recruitment');
export const getCreditedPhotos = () => read('creditedPhotos');
