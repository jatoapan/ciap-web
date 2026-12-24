import type { Album, ClubEvent, Photo } from '@/types/domain';
import { formatEventDate } from './schedule';

const newestFirst = (events: ClubEvent[]) =>
  events.filter(({ photos }) => photos.length > 0).sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));

/** La galería se arma con los eventos que tienen fotos. */
export const albumsOf = (events: ClubEvent[]): Album[] =>
  newestFirst(events).map(({ slug, title, category, startsAt, photos }) => ({
    slug,
    title,
    category,
    year: formatEventDate(startsAt).year,
    photos,
  }));

/** Fotos de «Vida en el club»: las más recientes. Con menos de cinco quedan dos o una, que llenan la fila. */
export function clubPhotosOf(events: ClubEvent[]): Photo[] {
  const photos = newestFirst(events).flatMap((event) => event.photos);
  return photos.slice(0, photos.length >= 5 ? 5 : 2);
}
