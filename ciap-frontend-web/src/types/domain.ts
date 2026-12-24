/** Tipos del dominio. Los componentes dependen de estos, no de Sanity. */
import type { ImageMetadata } from 'astro';

export interface SocialLink {
  name: 'instagram' | 'linkedin' | 'youtube' | 'github' | 'tiktok' | 'linktree';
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
  status: ProjectStatus;
  /** AAAA-MM: cuándo terminó, o cuándo empezó si sigue en desarrollo. */
  date: string;
  /** Un párrafo por elemento. */
  about: string[];
  team: string[];
  technologies: string[];
  /** La primera es la principal. Sin ninguna se dibuja la figura de su área. */
  images: Photo[];
  repoUrl?: string;
  demoUrl?: string;
}

export type ProjectStatus = 'desarrollo' | 'terminado';

export type EventCategory =
  | 'taller'
  | 'curso'
  | 'charla'
  | 'competencia'
  | 'jornada'
  | 'feria'
  | 'visita'
  | 'presentacion'
  | 'induccion'
  | 'reconocimiento'
  | 'integracion'
  | 'social'
  | 'otra';

export type Audience = 'publico' | 'espol' | 'miembros';

export interface ClubEvent extends Mockable {
  slug: string;
  title: string;
  category: EventCategory;
  audience: Audience;
  /** ISO 8601 con zona horaria. */
  startsAt: string;
  endsAt: string;
  /** Aula, plataforma o ambas. */
  place: string;
  summary: string;
  image?: Photo;
  /** Fotos de lo que pasó. Forman su álbum en la galería. */
  photos: Photo[];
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
  /** Sigla, p. ej. FIEC. */
  faculty?: string;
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

/** Las fotos de un evento en la galería. Comparte su `slug`. */
export interface Album {
  slug: string;
  title: string;
  category: EventCategory;
  year: string;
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
