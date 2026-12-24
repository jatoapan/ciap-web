import type { LightboxAlbum } from '@/components/interactive/Lightbox';
import type { Album, ClubEvent, Photo } from '@/types/domain';
import { getImage } from 'astro:assets';

/** Versión grande de una foto, con su crédito. */
export async function fullPhoto({ src, alt, credit, generated }: Photo) {
  const width = Math.min(src.width, 1600);
  const image = await getImage({ src, width, format: 'webp' });
  return {
    src: image.src,
    width,
    height: Math.round((width * src.height) / src.width),
    alt,
    credit: generated ? 'Escena ilustrativa, generada con IA' : credit ? `Foto de ${credit.author}, ${credit.license}` : '',
  };
}

export const toViewer = async (
  slug: string,
  title: string,
  photos: Photo[],
  link?: LightboxAlbum['link'],
): Promise<LightboxAlbum> => ({
  slug,
  title,
  photos: await Promise.all(photos.map(fullPhoto)),
  ...(link && { link }),
});

/** Portada y fotos del álbum de un evento, sin repetir. */
export function eventPhotos(event: ClubEvent, album?: Album): Photo[] {
  const all = [...(event.image ? [event.image] : []), ...(album?.photos ?? [])];
  return all.filter((photo, index) => all.findIndex((other) => other.src.src === photo.src.src) === index);
}
