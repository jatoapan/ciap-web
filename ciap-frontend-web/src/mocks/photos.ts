import type { ImageMetadata } from 'astro';
import credits from '@/assets/ilustrativas/creditos.json';
import type { Photo } from '@/types/domain';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/ilustrativas/*.jpg', {
  eager: true,
});

const image = (src: ImageMetadata) => ({ src, width: src.width, height: src.height });

export type PhotoName = keyof typeof credits;

/** Fotos con licencia libre. Las de `club-campus` y `club-fiec` son de ESPOL; el resto, ilustrativas. */
export function photo(name: PhotoName): Photo {
  const file = files[`/src/assets/ilustrativas/${name}.jpg`];
  if (!file) throw new Error(`Falta la foto "${name}" en src/assets/ilustrativas.`);
  const { alt, ...credit } = credits[name];
  return { ...image(file.default), alt, credit };
}

/** Pantallas ficticias dibujadas con `scripts/mock-screens.mjs`. */
export function screen(name: 'asistente' | 'vision' | 'datos' | 'asistencia' | 'despliegues', alt: string): Photo {
  const file = files[`/src/assets/ilustrativas/proyecto-${name}.jpg`];
  if (!file) throw new Error(`Falta la pantalla "${name}". Ejecuta scripts/mock-screens.mjs.`);
  return { ...image(file.default), alt };
}

const scenes = {
  equipo: 'Estudiantes programando en laptops alrededor de una mesa',
  laboratorio: 'Laboratorio de computación con estudiantes trabajando en grupos',
  taller: 'Taller en un laboratorio, con una persona señalando la pantalla',
  auditorio: 'Auditorio lleno durante una charla',
  companeros: 'Tres estudiantes sonríen mientras trabajan en sus laptops',
};

/** Escenas provisionales generadas con IA (ver scripts/reference-scenes.mjs). */
export function scene(name: keyof typeof scenes): Photo {
  const file = files[`/src/assets/ilustrativas/escena-${name}.jpg`];
  if (!file) throw new Error(`Falta la escena "${name}". Ejecuta scripts/reference-scenes.mjs.`);
  return { ...image(file.default), alt: scenes[name], generated: true };
}

export const allPhotos = (Object.keys(credits) as PhotoName[]).map(photo);
