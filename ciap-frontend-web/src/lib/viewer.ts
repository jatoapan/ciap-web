import type { LightboxAlbum } from '@/components/interactive/Lightbox';
import type { Album, ClubEvent, Photo } from '@/types/domain';
import { getImage } from 'astro:assets';

/** Versión grande de una foto, con su crédito. */
export async function fullPhoto({ alt, credit, generated, ...original }: Photo) {
  const width = Math.min(original.width, 1600);
  const height = Math.round((width * original.height) / original.width);
  const image = await getImage({ src: original.src, width, height, format: 'webp' });
  return {
    src: image.src,
    width,
    height,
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

const address = ({ src }: Photo) => (typeof src === 'string' ? src : src.src);

/** Portada y fotos del álbum de un evento, sin repetir. */
export function eventPhotos(event: ClubEvent, album?: Album): Photo[] {
  const all = [...(event.image ? [event.image] : []), ...(album?.photos ?? [])];
  return all.filter((photo, index) => all.findIndex((other) => address(other) === address(photo)) === index);
}
