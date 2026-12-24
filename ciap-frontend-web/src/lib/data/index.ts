/** Único punto de acceso a datos para páginas y layouts. */
import { achievements, areas } from '@/config/club';
import { siteSettings } from '@/config/site';
import { DATA_SOURCE, SANITY_PROJECT_ID } from 'astro:env/server';
import type { Content } from './content';
import { resolveDataSource } from './source';

const source = resolveDataSource({ DATA_SOURCE, SANITY_PROJECT_ID });

export const usesMockData = source === 'mock';

const load = async (): Promise<Content> =>
  usesMockData ? (await import('@/mocks')).mockContent : (await import('./sanity')).loadSanity();

let cached: Promise<Content> | undefined;

/** Una lectura por compilación. En desarrollo se repite, para ver los cambios al recargar. */
const content = () => (import.meta.env.DEV ? load() : (cached ??= load()));
const read = async <K extends keyof Content>(key: K): Promise<Content[K]> => (await content())[key];

// Fijo en el código: cambia muy poco y el diseño depende de ello.
export const getSiteSettings = async () => siteSettings;
export const getAchievements = async () => achievements;
export const getAreas = async () => areas;

export const getMetrics = () => read('metrics');
export const getProjects = () => read('projects');
export const getFeaturedProjects = async () =>
  (await getProjects()).filter((project) => project.featured).slice(0, 3);
export const getEvents = () => read('events');
export const getClubPhotos = () => read('clubPhotos');
export const getPartners = () => read('partners');
export const getClubProfile = () => read('profile');
export const getBoards = () => read('boards');
export const getMembers = () => read('members');
export const getAlbums = () => read('albums');
export const getRecruitment = () => read('recruitment');
export const getCreditedPhotos = () => read('creditedPhotos');
