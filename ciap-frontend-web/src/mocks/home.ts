import type { ClubEvent, Metric, Partner, Project } from '@/types/domain';
import { photo, scene, screen } from './photos';

export const metrics: Metric[] = [
  { value: '+1.7K', label: 'Seguidores en Instagram' },
  { value: '+40', label: 'Miembros y graduados', isMock: true },
  { value: '+25', label: 'Eventos realizados', isMock: true },
];

export const projects: Project[] = [
  {
    slug: 'asistente-del-campus',
    title: 'Asistente del campus',
    summary: 'Responde preguntas sobre horarios, reglamentos y servicios a partir de documentos.',
    status: 'desarrollo',
    date: '2026-10',
    area: 'agentes',
    alsoIn: ['ia'],
    technologies: ['Python', 'LangChain'],
    images: [screen('asistente', 'Pantalla de ejemplo con un mapa y un chat')],
    isMock: true,
    about: [
      'La información sobre trámites, horarios y ubicaciones está repartida en varios documentos y páginas, y cuesta encontrarla a tiempo.',
      'Reúne los documentos y los divide en fragmentos que se pueden buscar. Responde en lenguaje natural y cita el documento del que sale cada respuesta. Muestra en un mapa los lugares que menciona.',
    ],
    team: ['Miembro de ejemplo 1', 'Miembro de ejemplo 3', 'Miembro de ejemplo 5'],
  },
  {
    slug: 'seguridad-en-laboratorio',
    title: 'Detector de seguridad en laboratorio',
    summary: 'Revisa con una cámara que los equipos y las salidas del laboratorio estén en orden.',
    status: 'terminado',
    date: '2026-08',
    area: 'ia',
    technologies: ['PyTorch', 'FastAPI'],
    images: [screen('vision', 'Pantalla de ejemplo con objetos detectados en un aula')],
    isMock: true,
    about: [
      'Revisar a mano que un laboratorio quede en orden toma tiempo, y un extintor tapado o un paso bloqueado puede pasar inadvertido.',
      'Una cámara fija toma imágenes del laboratorio cuando no hay personas. Un modelo de detección ubica extintores, monitores y sillas. Si algo falta o bloquea el paso, crea un aviso para quien está a cargo.',
    ],
    team: ['Miembro de ejemplo 1', 'Miembro de ejemplo 7'],
  },
  {
    slug: 'uso-de-biblioteca',
    title: 'Uso de biblioteca',
    summary: 'Estima la ocupación por hora de la biblioteca con datos históricos.',
    status: 'terminado',
    date: '2026-06',
    area: 'datos',
    alsoIn: ['ia'],
    technologies: ['Scikit-learn', 'Streamlit'],
    images: [screen('datos', 'Pantalla de ejemplo con gráficos de ocupación')],
    isMock: true,
    about: [
      'En época de exámenes la biblioteca se llena y no hay forma de saber de antemano a qué hora habrá espacio.',
      'Ordena los registros históricos de ocupación por día, hora y sala. Entrena un modelo que estima la ocupación de las próximas horas. Presenta el resultado en un panel que se entiende de un vistazo.',
    ],
    team: ['Miembro de ejemplo 2', 'Miembro de ejemplo 6'],
  },
  {
    slug: 'registro-de-asistencia',
    title: 'Registro de asistencia',
    summary: 'Marca la asistencia a los talleres con un código QR desde el teléfono.',
    status: 'terminado',
    date: '2026-03',
    area: 'software',
    technologies: ['React', 'PostgreSQL'],
    images: [screen('asistencia', 'Pantalla de ejemplo con un código QR y una lista de asistentes')],
    isMock: true,
    about: [
      'Pasar lista en papel retrasa el inicio de cada taller y después hay que copiar los nombres a mano.',
      'Cada taller genera un código que se proyecta al empezar. Quien asiste lo escanea y confirma su nombre. La lista se actualiza al momento y se puede descargar.',
    ],
    team: ['Miembro de ejemplo 7', 'Miembro de ejemplo 8'],
  },
  {
    slug: 'panel-de-despliegues',
    title: 'Panel de despliegues',
    summary: 'Reúne el estado de los servicios del club y avisa cuando uno deja de responder.',
    status: 'terminado',
    date: '2025-11',
    area: 'cloud',
    alsoIn: ['software'],
    technologies: ['Docker', 'Grafana'],
    images: [],
    isMock: true,
    about: [
      'Con varios proyectos publicados, un servicio caído podía pasar días sin que alguien lo notara.',
      'Cada servicio informa su estado una vez por minuto. El panel muestra los tiempos de respuesta y las últimas versiones. Si un servicio no responde, llega un aviso al equipo.',
    ],
    team: ['Miembro de ejemplo 4'],
  },
];

const event = (
  slug: string,
  title: string,
  category: ClubEvent['category'],
  day: string,
  from: string,
  to: string,
  summary: string,
  extra: Partial<ClubEvent> = {},
): ClubEvent => ({
  slug,
  title,
  category,
  audience: 'publico',
  startsAt: `${day}T${from}:00-05:00`,
  endsAt: `${day}T${to}:00-05:00`,
  place: 'FIEC, aula por confirmar',
  summary,
  photos: [],
  isMock: true,
  ...extra,
});

/** Títulos de ejemplo. Las fotos son de ESPOL o escenas generadas con IA, no de actos del club. */
export const events: ClubEvent[] = [
  event('hackathon-2025', 'Hackathon interno', 'competencia', '2025-08-22', '09:00', '19:00',
    'Equipos de estudiantes desarrollaron un prototipo en un día y lo presentaron al final.',
    { audience: 'miembros', image: scene('equipo'), photos: [scene('equipo'), scene('companeros'), scene('laboratorio')] }),
  event('visita-fiec', 'Recorrido por los laboratorios', 'visita', '2025-10-09', '10:00', '12:00',
    'Recorrido por la FIEC para conocer sus laboratorios y las líneas de trabajo del club.',
    { image: photo('club-fiec'), photos: [photo('club-campus'), photo('club-fiec')] }),
  event('primer-agente', 'Construye tu primer agente', 'taller', '2026-05-18', '16:00', '18:00',
    'Taller práctico para conectar un modelo de lenguaje con herramientas externas.',
    { image: scene('taller'), photos: [scene('taller'), scene('laboratorio')] }),
  event('vision-en-produccion', 'Visión por computador en producción', 'charla', '2026-05-24', '17:00', '18:30',
    'Qué cambia cuando un modelo de visión sale del cuaderno y atiende casos reales.',
    { image: scene('auditorio') }),
  event('visita-de-induccion', 'Inducción para nuevos miembros', 'induccion', '2026-06-02', '15:00', '17:00',
    'Presentación del club, de las áreas de trabajo y de los proyectos abiertos.',
    { audience: 'miembros', image: scene('companeros') }),
  event('premiacion', 'Premiación de clubes', 'reconocimiento', '2026-07-10', '10:00', '12:00',
    'Acto de reconocimiento a los clubes estudiantiles del periodo.',
    { audience: 'espol', photos: [scene('auditorio'), photo('club-monumento')] }),
  event('taller-de-agentes', 'Agentes con n8n y modelos de lenguaje', 'taller', '2027-05-14', '16:00', '18:00',
    'Armaremos un flujo que lee un correo, consulta un documento y prepara una respuesta. Trae tu laptop; no hace falta experiencia previa.',
    { image: scene('laboratorio'), registrationUrl: 'https://example.com/registro' }),
  event('charla-de-datos', 'Cómo se evalúa un modelo', 'charla', '2027-05-21', '17:00', '18:30',
    'Métricas, conjuntos de prueba y errores frecuentes al decidir si un modelo sirve.',
    { place: 'Zoom', image: scene('auditorio') }),
  event('hackathon-de-ia', 'Hackathon de IA y datos', 'competencia', '2027-06-04', '09:00', '19:00',
    'Tres días para formar equipo, resolver un reto con datos y presentar el resultado.',
    { audience: 'espol', endsAt: '2027-06-06T19:00:00-05:00', place: 'FIEC, aula por confirmar, y Zoom' }),
];

export const clubPhotos = [
  scene('laboratorio'),
  scene('companeros'),
  photo('club-monumento'),
  scene('taller'),
  photo('club-fiec'),
];

/** Sin nombres reales hasta que cada aliado autorice el uso de su logo. */
export const partners: Partner[] = Array.from({ length: 4 }, () => ({
  name: 'Logo por confirmar',
  isMock: true,
}));
