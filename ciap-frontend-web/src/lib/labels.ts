import type { AreaSlug, Audience, EventCategory, ProjectStatus } from '@/types/domain';
import type { Figure } from './dot-figures';

/** Nombre, color y dibujo de cada categoría de evento. */
export const eventCategories: Record<EventCategory, { label: string; area: AreaSlug; figure: Figure }> = {
  taller: { label: 'Taller', area: 'agentes', figure: 'agentes' },
  curso: { label: 'Curso o bootcamp', area: 'agentes', figure: 'unirme' },
  charla: { label: 'Charla o panel', area: 'software', figure: 'ponente' },
  competencia: { label: 'Hackathon o concurso', area: 'ia', figure: 'idea' },
  jornada: { label: 'Conferencia o jornada', area: 'software', figure: 'eventos' },
  feria: { label: 'Feria o exposición', area: 'robotica', figure: 'empresa' },
  visita: { label: 'Visita técnica', area: 'cloud', figure: 'directiva' },
  presentacion: { label: 'Presentación de proyectos', area: 'ia', figure: 'proyectos' },
  induccion: { label: 'Inducción', area: 'datos', figure: 'miembros' },
  reconocimiento: { label: 'Reconocimiento', area: 'robotica', figure: 'mision' },
  integracion: { label: 'Integración', area: 'datos', figure: 'alianza' },
  social: { label: 'Labor social', area: 'investigacion', figure: 'alianza' },
  otra: { label: 'Otra actividad', area: 'investigacion', figure: 'eventos' },
};

/** Solo las categorías que tienen algo que mostrar, en su orden habitual. */
export const usedCategories = (items: { category: EventCategory }[]) => {
  const used = new Set(items.map(({ category }) => category));
  return (Object.keys(eventCategories) as EventCategory[])
    .filter((value) => used.has(value))
    .map((value) => ({ value, label: eventCategories[value].label }));
};

export const audiences: Record<Audience, string> = {
  publico: 'Público general',
  espol: 'Comunidad ESPOL',
  miembros: 'Miembros del club',
};

export const projectStatuses: Record<ProjectStatus, string> = {
  desarrollo: 'En desarrollo',
  terminado: 'Terminado',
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

/** Temas en una línea: minúscula tras la coma, salvo en siglas como API. */
export const topicList = (topics: string[]) =>
  topics.map((topic, i) => (i && !/^[A-Z]{2}/.test(topic) ? topic.charAt(0).toLowerCase() + topic.slice(1) : topic)).join(', ');
