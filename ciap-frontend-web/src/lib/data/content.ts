import type { Texts } from '@/config/texts';
import type {
  BoardPeriod,
  ClubEvent,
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
  projects: Project[];
  members: Member[];
  boards: BoardPeriod[];
  partners: Partner[];
  recruitment: Recruitment;
  metrics: Metric[];
  clubPhotos: Photo[];
  texts: Texts;
  /** Fotos de terceros con licencia que pide atribución. */
  creditedPhotos: Photo[];
}
