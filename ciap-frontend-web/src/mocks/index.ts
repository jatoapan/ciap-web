import type { Content } from '@/lib/data/content';
import { albums, boards, members, profile, recruitment } from './club';
import { clubPhotos, events, metrics, partners, projects } from './home';
import { allPhotos } from './photos';

export const mockContent: Content = {
  events,
  albums,
  projects,
  members,
  boards,
  partners,
  recruitment,
  metrics,
  clubPhotos,
  profile,
  creditedPhotos: allPhotos,
};
