/** Único punto de acceso a datos para páginas y layouts. */
import * as club from '@/mocks/club';
import * as home from '@/mocks/home';
import { allPhotos } from '@/mocks/photos';
import { siteSettings } from '@/mocks/site';
import { DATA_SOURCE, SANITY_PROJECT_ID } from 'astro:env/server';
import { resolveDataSource } from './source';

const source = resolveDataSource({ DATA_SOURCE, SANITY_PROJECT_ID });

export const usesMockData = source === 'mock';

function pendingSanity(): never {
  throw new Error('La lectura desde Sanity se implementa en la ETAPA 4. Usa DATA_SOURCE=mock.');
}

/** Lee del mock o, desde la ETAPA 4, de Sanity. */
const read = async <T>(mock: T): Promise<T> => (usesMockData ? mock : pendingSanity());

export const getSiteSettings = () => read(siteSettings);
export const getAchievements = () => read(home.achievements);
export const getMetrics = () => read(home.metrics);
export const getAreas = () => read(home.areas);
export const getProjects = () => read(home.projects);
export const getFeaturedProjects = async () =>
  (await getProjects()).filter((project) => project.featured).slice(0, 3);
export const getEvents = () => read(home.events);
export const getClubPhotos = () => read(home.clubPhotos);
export const getPartners = () => read(home.partners);
export const getClubProfile = () => read(club.profile);
export const getBoards = () => read(club.boards);
export const getMembers = () => read(club.members);
export const getAlbums = () => read(club.albums);
export const getRecruitment = () => read(club.recruitment);
export const getCreditedPhotos = () => read(allPhotos);
