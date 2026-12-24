/**
 * Textos de la web que se pueden cambiar desde Sanity.
 * Son también el valor inicial del editor: si allí se borra uno, vuelve el de aquí.
 */
export interface TextItem {
  title: string;
  text: string;
}

export interface Milestone {
  period: string;
  title: string;
  description: string;
}

export const defaultTexts = {
  home: {
    description:
      'Somos el Club de Inteligencia Artificial Politécnico, de ESPOL. Llevamos lo que construimos fuera del salón: lo presentamos en eventos, lo ponemos a prueba y lo mejoramos.',
    areas:
      'Somos un club de tecnología. La inteligencia artificial es el punto de partida; las demás áreas la convierten en algo que funciona.',
    rank: '3.er',
    rankPeriods: '2024–2025 y 2025–2026',
    closingTitle: 'Una buena idea necesita aliados',
    closingText:
      'Colaboramos en proyectos, eventos e investigación. Los objetivos se definen en conjunto y el crédito se comparte.',
  },
  about: {
    title: 'Aprendemos construyendo',
    intro: 'Estudiamos, probamos y enseñamos lo que aprendemos. Así crece cada persona y crece el club.',
    mission:
      'Formar talento en inteligencia artificial y tecnología mediante la práctica, los proyectos propios y el conocimiento compartido.',
    vision:
      'Ser una cuna de talento donde crezcan profesionales, emprendimientos y encuentros de tecnología que aporten a Ecuador, dentro y fuera de ESPOL.',
    history: [
      {
        period: '2024–2025',
        title: '3.er lugar',
        description: 'Reconocimiento entre los clubes estudiantiles de ESPOL.',
      },
      {
        period: '2025–2026',
        title: '3.er lugar',
        description: 'El club mantiene el puesto por segundo periodo seguido.',
      },
    ] as Milestone[],
  },
  join: {
    title: 'Tu curiosidad tiene lugar aquí',
    intro: 'Pedimos compromiso y trabajo en equipo. A cambio, aprendes haciendo y construyes proyectos propios.',
    requirements: [
      { title: 'Estudiar en ESPOL', text: 'De cualquier carrera y semestre.' },
      { title: 'Ganas de aprender', text: 'No hace falta experiencia previa.' },
      { title: 'Disponibilidad', text: 'Para talleres, reuniones y proyectos.' },
      { title: 'Iniciativa', text: 'Para proponer ideas y trabajar en equipo.' },
    ] as TextItem[],
    benefits: [
      { title: 'Talleres', text: 'Aplicas en el momento lo que aprendes, con la guía de otros miembros.' },
      { title: 'Proyectos', text: 'Trabajo propio que puedes mostrar y explicar en una entrevista.' },
      { title: 'Red de contactos', text: 'Conoces a docentes, profesionales y estudiantes de otras carreras.' },
      { title: 'Hackathones', text: 'Practicas trabajar en equipo, decidir rápido y presentar tus ideas.' },
    ] as TextItem[],
    closingTitle: '¿No eres estudiante?',
    closingText: 'También puedes colaborar con el club en proyectos, eventos o investigación.',
  },
  contact: {
    title: 'Hablemos',
    intro: 'Cuéntanos tu idea, tu duda o tu propuesta.',
    email: 'ciap@espol.edu.ec',
    instagram: 'https://www.instagram.com/ciap_espol/',
    linkedin: 'https://www.linkedin.com/company/club-ciap/',
    youtube: 'https://www.youtube.com/@ciapespol',
    github: '',
    tiktok: '',
    linktree: '',
    ways: [
      { title: 'Proyectos', text: 'Un reto real, un equipo que lo trabaja y un resultado que se puede mostrar.' },
      { title: 'Eventos', text: 'Talleres, charlas, conferencias y hackathones organizados en conjunto.' },
      { title: 'Investigación', text: 'Experimentos y publicaciones sobre un tema de interés común.' },
      {
        title: 'Experiencia y recursos',
        text: 'Mentorías, herramientas, espacios o patrocinio para llevar una idea más lejos.',
      },
    ] as TextItem[],
    closingTitle: '¿Tienes una colaboración en mente?',
    closingText: 'Cuéntanos la idea. Los aportes, los tiempos y los créditos se acuerdan en conjunto.',
  },
  projects: {
    title: 'Proyectos del club',
    intro: 'Cada uno parte de un problema concreto. Aquí ves cómo se resolvió y quiénes lo hicieron.',
    closingTitle: '¿Tienes una idea para un proyecto?',
    closingText: 'Cuéntanos qué quieres construir y vemos juntos por dónde empezar.',
  },
  events: {
    title: 'Próximos eventos',
    intro: 'Muchos están abiertos a cualquier persona, sea o no de ESPOL. Aparta la fecha y trae a alguien.',
    closingTitle: '¿Buscas algo que ya pasó?',
    closingText: 'Ahí están los eventos anteriores, con sus fotos.',
  },
  past: {
    title: 'Eventos pasados',
    intro: 'Lo que organizamos y lo que vivimos, con sus fotos.',
    closingTitle: '¿Quieres ver más fotos?',
    closingText: 'En la galería están todos los álbumes, por categoría y por año.',
  },
  gallery: {
    title: 'Galería del club',
    intro: 'Lo que no cabe en un informe: las caras, los nervios y las celebraciones.',
    closingTitle: '¿Quieres salir en la próxima foto?',
    closingText: 'Revisa la agenda y elige a qué evento venir.',
  },
  board: {
    title: 'Directiva del club',
    intro: 'Detrás de cada evento hay quien lo planifica, lo organiza y llega antes que el resto.',
    closingTitle: '¿Buscas a todo el equipo?',
    closingText: 'Aquí están quienes participan en los proyectos, los talleres y los eventos.',
  },
  members: {
    title: 'Miembros del club',
    intro: 'Carreras distintas, una misma mesa. Aquí están las personas del club, con su carrera y sus perfiles.',
    closingTitle: '¿Buscas a quienes dirigen el club?',
    closingText: 'Aquí están la directiva actual y las de periodos anteriores.',
  },
  footer: { phrase: 'Nos mueve entender cómo funcionan las cosas. Nos encuentras en ESPOL, Guayaquil.' },
};

export type Texts = typeof defaultTexts;

/** Lo que llega de Sanity: cualquier página o texto puede faltar. */
export type TextOverrides = {
  [Page in keyof Texts]?: { [Key in keyof Texts[Page]]?: Texts[Page][Key] | null } | null;
};

const isFilled = (value: unknown) => (typeof value === 'string' ? value.trim() !== '' : Array.isArray(value) && value.length > 0);

/** Aplica los textos de Sanity sobre los predeterminados y omite los vacíos. */
export function mergeTexts(overrides: TextOverrides | null | undefined): Texts {
  const pages = Object.entries(defaultTexts).map(([page, texts]) => {
    const own = Object.entries(overrides?.[page as keyof Texts] ?? {}).filter(([, value]) => isFilled(value));
    return [page, { ...texts, ...Object.fromEntries(own) }];
  });
  return Object.fromEntries(pages) as Texts;
}
