import type {
  Album,
  BoardPeriod,
  ClubEvent,
  ClubProfile,
  Member,
  Metric,
  Partner,
  Photo,
  Project,
  Recruitment,
} from '@/types/domain';

/** Contenido que cambia con el tiempo. Lo entregan los datos de ejemplo o Sanity. */
export interface Content {
  events: ClubEvent[];
  albums: Album[];
  projects: Project[];
  members: Member[];
  boards: BoardPeriod[];
  partners: Partner[];
  recruitment: Recruitment;
  metrics: Metric[];
  clubPhotos: Photo[];
  profile: ClubProfile;
  /** Fotos de terceros con licencia que pide atribución. */
  creditedPhotos: Photo[];
}
