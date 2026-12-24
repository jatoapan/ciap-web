/** Tipos del dominio. Los componentes dependen de estos, no de Sanity. */
import type { ImageMetadata } from 'astro';

export interface SocialLink {
  name: 'instagram' | 'linkedin' | 'youtube' | 'github';
  label: string;
  href: string;
}

export interface SiteSettings {
  name: string;
  fullName: string;
  description: string;
  email: string;
  address: string[];
  social: SocialLink[];
}

/** Marca el contenido de ejemplo para rotularlo en la interfaz. */
interface Mockable {
  isMock?: boolean;
}

export interface Photo {
  /** Archivo local o dirección de la imagen en el CMS. */
  src: ImageMetadata | string;
  width: number;
  height: number;
  alt: string;
  /** Imagen generada con IA que ocupa el lugar de una foto real. */
  generated?: boolean;
  credit?: { author: string; license: string; licenseUrl: string; source: string };
}

export type AreaSlug = 'ia' | 'datos' | 'agentes' | 'software' | 'cloud' | 'robotica' | 'investigacion';

export interface Area {
  slug: AreaSlug;
  title: string;
  description: string;
  topics: string[];
}

export interface Achievement {
  title: string;
  period: string;
}

export interface Metric extends Mockable {
  value: string;
  label: string;
}

export interface Project extends Mockable {
  slug: string;
  title: string;
  summary: string;
  /** Área principal: da el color y la etiqueta. */
  area: AreaSlug;
  /** Hasta dos áreas más. El proyecto también sale al filtrar por ellas. */
  alsoIn?: [AreaSlug] | [AreaSlug, AreaSlug];
  technologies: string[];
  image: Photo;
  featured: boolean;
  problem: string;
  solution: string[];
  authors: string[];
  repoUrl?: string;
  demoUrl?: string;
}

export type EventType = 'taller' | 'charla' | 'hackathon' | 'convocatoria';

export type EventMode = 'presencial' | 'virtual' | 'hibrido';

export interface ClubEvent extends Mockable {
  slug: string;
  title: string;
  type: EventType;
  mode: EventMode;
  /** ISO 8601 con zona horaria. */
  startsAt: string;
  endsAt: string;
  /** Vacío si es virtual. */
  place?: string;
  summary: string;
  image?: Photo;
  /** Álbum de la galería con sus fotos. */
  album?: string;
  registrationUrl?: string;
}

export interface Partner extends Mockable {
  name: string;
  logo?: Photo;
  href?: string;
}

interface Profile extends Mockable {
  name: string;
  career: string;
  photo?: Photo;
  github?: string;
  linkedin?: string;
}

export interface BoardMember extends Profile {
  role: string;
}

export interface BoardPeriod {
  period: string;
  members: BoardMember[];
}

export interface Member extends Profile {
  graduated: boolean;
}

export interface Milestone extends Mockable {
  period: string;
  title: string;
  description: string;
}

export interface ClubProfile extends Mockable {
  history: Milestone[];
  mission: string;
  vision: string;
}

export type AlbumCategory = 'i3awards' | 'talleres' | 'delegaciones' | 'hackathones';

export interface Album extends Mockable {
  slug: string;
  title: string;
  category: AlbumCategory;
  year: number;
  photos: Photo[];
}

export interface Recruitment extends Mockable {
  period: string;
  /** ISO 8601 con zona horaria. Fuera de este rango la convocatoria está cerrada. */
  opensAt: string;
  closesAt: string;
  /** Google Form. Sin él se postula por correo. */
  formUrl?: string;
}
