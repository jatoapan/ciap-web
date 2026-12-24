import type { Content } from '@/lib/data/content';
import { boards, members, recruitment, texts } from './club';
import { clubPhotos, events, metrics, partners, projects } from './home';
import { allPhotos } from './photos';

export const mockContent: Content = {
  events,
  projects,
  members,
  boards,
  partners,
  recruitment,
  metrics,
  clubPhotos,
  texts,
  creditedPhotos: allPhotos,
};
