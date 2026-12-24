import type { AlbumCategory, AreaSlug, ClubEvent, EventMode, EventType } from '@/types/domain';

/** Nombre visible y color de cada tipo de evento. */
export const eventTypes: Record<EventType, { label: string; area: AreaSlug }> = {
  taller: { label: 'Taller', area: 'agentes' },
  charla: { label: 'Charla', area: 'software' },
  hackathon: { label: 'Hackathon', area: 'ia' },
  convocatoria: { label: 'Convocatoria', area: 'datos' },
};

export const eventModes: Record<EventMode, string> = {
  presencial: 'Presencial',
  virtual: 'Virtual',
  hibrido: 'Híbrido',
};

/** Dónde ocurre, según la modalidad. */
export const eventPlace = ({ mode, place }: ClubEvent) => {
  if (mode === 'virtual') return 'En línea';
  const room = place ?? 'Lugar por confirmar';
  return mode === 'hibrido' ? `${room}, y en línea` : room;
};

/** Nombre corto de cada área, para filtros y etiquetas con poco sitio. */
export const areaShort: Record<AreaSlug, string> = {
  ia: 'IA',
  datos: 'Datos',
  agentes: 'Agentes',
  software: 'Software',
  cloud: 'Cloud',
  robotica: 'Robótica',
  investigacion: 'Investigación',
};

export const albumCategories: Record<AlbumCategory, string> = {
  i3awards: 'i3Awards',
  talleres: 'Talleres',
  delegaciones: 'Delegaciones',
  hackathones: 'Hackathones',
};

/** Opciones para `Filter` a partir de un registro de etiquetas. */
export const toOptions = <T extends string>(labels: Record<T, string | { label: string }>) =>
  (Object.entries(labels) as [T, string | { label: string }][]).map(([value, item]) => ({
    value,
    label: typeof item === 'string' ? item : item.label,
  }));

/** Temas en una línea: minúscula tras la coma, salvo en siglas como API. */
export const topicList = (topics: string[]) =>
  topics.map((topic, i) => (i && !/^[A-Z]{2}/.test(topic) ? topic.charAt(0).toLowerCase() + topic.slice(1) : topic)).join(', ');
