import type { Achievement, Area, ClubEvent, Metric, Partner, Photo, Project } from '@/types/domain';
import { photo, scene, screen } from './photos';

/** Confirmados en el brief. */
export const achievements: Achievement[] = [
  { title: '3.º Mejor Club ESPOL', period: '2024–2025' },
  { title: '3.º Mejor Club ESPOL', period: '2025–2026' },
];

export const metrics: Metric[] = [
  { value: '+1.7K', label: 'Seguidores en Instagram' },
  { value: '+40', label: 'Miembros y graduados', isMock: true },
  { value: '+25', label: 'Talleres y proyectos', isMock: true },
];

/** Áreas definidas con CIAP. Nombran el campo, no la herramienta: AWS o n8n son tecnologías del proyecto. */
export const areas: Area[] = [
  {
    slug: 'ia',
    title: 'Inteligencia artificial',
    description: 'Entrenamos y evaluamos modelos para resolver problemas concretos.',
    topics: ['Machine learning', 'Visión por computador', 'Lenguaje', 'IA generativa'],
  },
  {
    slug: 'datos',
    title: 'Ciencia de datos',
    description: 'Buscamos en los datos respuestas que se puedan explicar.',
    topics: ['Análisis', 'Visualización', 'Ingeniería de datos'],
  },
  {
    slug: 'agentes',
    title: 'Agentes y automatización',
    description: 'Conectamos herramientas para que las tareas repetitivas se hagan solas.',
    topics: ['Agentes', 'Bots', 'Flujos entre sistemas'],
  },
  {
    slug: 'software',
    title: 'Desarrollo de software',
    description: 'Convertimos una idea en una aplicación que otras personas pueden usar.',
    topics: ['Web', 'Móvil', 'API'],
  },
  {
    slug: 'cloud',
    title: 'Cloud y DevOps',
    description: 'Publicamos los proyectos y cuidamos que sigan funcionando.',
    topics: ['Infraestructura', 'Despliegue', 'Operación'],
  },
  {
    slug: 'robotica',
    title: 'Robótica e IoT',
    description: 'Para quienes quieren construir algo que se pueda tocar.',
    topics: ['Electrónica', 'Sensores', 'Sistemas embebidos'],
  },
  {
    slug: 'investigacion',
    title: 'Investigación',
    description: 'Estudiamos un tema a fondo, experimentamos y documentamos los resultados.',
    topics: ['Artículos', 'Experimentos', 'Colaboración académica'],
  },
];

export const projects: Project[] = [
  {
    slug: 'asistente-del-campus',
    title: 'Asistente del campus',
    summary: 'Responde preguntas sobre horarios, reglamentos y servicios a partir de documentos.',
    area: 'agentes',
    alsoIn: ['ia'],
    technologies: ['Python', 'LangChain'],
    image: screen('asistente', 'Pantalla de ejemplo con un mapa y un chat'),
    featured: true,
    isMock: true,
    problem:
      'La información sobre trámites, horarios y ubicaciones está repartida en varios documentos y páginas, y cuesta encontrarla a tiempo.',
    solution: [
      'Reúne los documentos y los divide en fragmentos que se pueden buscar.',
      'Responde en lenguaje natural y cita el documento del que sale cada respuesta.',
      'Muestra en un mapa los lugares que menciona.',
    ],
    authors: ['Miembro de ejemplo 1', 'Miembro de ejemplo 3', 'Miembro de ejemplo 5'],
  },
  {
    slug: 'seguridad-en-laboratorio',
    title: 'Detector de seguridad en laboratorio',
    summary: 'Revisa con una cámara que los equipos y las salidas del laboratorio estén en orden.',
    area: 'ia',
    technologies: ['PyTorch', 'FastAPI'],
    image: screen('vision', 'Pantalla de ejemplo con objetos detectados en un aula'),
    featured: true,
    isMock: true,
    problem:
      'Revisar a mano que un laboratorio quede en orden toma tiempo, y un extintor tapado o un paso bloqueado puede pasar inadvertido.',
    solution: [
      'Una cámara fija toma imágenes del laboratorio cuando no hay personas.',
      'Un modelo de detección ubica extintores, monitores y sillas.',
      'Si algo falta o bloquea el paso, crea un aviso para quien está a cargo.',
    ],
    authors: ['Miembro de ejemplo 1', 'Miembro de ejemplo 7'],
  },
  {
    slug: 'uso-de-biblioteca',
    title: 'Uso de biblioteca',
    summary: 'Estima la ocupación por hora de la biblioteca con datos históricos.',
    area: 'datos',
    alsoIn: ['ia'],
    technologies: ['Scikit-learn', 'Streamlit'],
    image: screen('datos', 'Pantalla de ejemplo con gráficos de ocupación'),
    featured: true,
    isMock: true,
    problem:
      'En época de exámenes la biblioteca se llena y no hay forma de saber de antemano a qué hora habrá espacio.',
    solution: [
      'Ordena los registros históricos de ocupación por día, hora y sala.',
      'Entrena un modelo que estima la ocupación de las próximas horas.',
      'Presenta el resultado en un panel que se entiende de un vistazo.',
    ],
    authors: ['Miembro de ejemplo 2', 'Miembro de ejemplo 6'],
  },
  {
    slug: 'registro-de-asistencia',
    title: 'Registro de asistencia',
    summary: 'Marca la asistencia a los talleres con un código QR desde el teléfono.',
    area: 'software',
    technologies: ['React', 'PostgreSQL'],
    image: screen('asistencia', 'Pantalla de ejemplo con un código QR y una lista de asistentes'),
    featured: false,
    isMock: true,
    problem: 'Pasar lista en papel retrasa el inicio de cada taller y después hay que copiar los nombres a mano.',
    solution: [
      'Cada taller genera un código que se proyecta al empezar.',
      'Quien asiste lo escanea y confirma su nombre.',
      'La lista se actualiza al momento y se puede descargar.',
    ],
    authors: ['Miembro de ejemplo 7', 'Miembro de ejemplo 8'],
  },
  {
    slug: 'panel-de-despliegues',
    title: 'Panel de despliegues',
    summary: 'Reúne el estado de los servicios del club y avisa cuando uno deja de responder.',
    area: 'cloud',
    alsoIn: ['software'],
    technologies: ['Docker', 'Grafana'],
    image: screen('despliegues', 'Pantalla de ejemplo con servicios y un gráfico de tiempos de respuesta'),
    featured: false,
    isMock: true,
    problem: 'Con varios proyectos publicados, un servicio caído podía pasar días sin que alguien lo notara.',
    solution: [
      'Cada servicio informa su estado una vez por minuto.',
      'El panel muestra los tiempos de respuesta y las últimas versiones.',
      'Si un servicio no responde, llega un aviso al equipo.',
    ],
    authors: ['Miembro de ejemplo 4'],
  },
];

const event = (
  slug: string,
  title: string,
  type: ClubEvent['type'],
  day: string,
  from: string,
  to: string,
  summary: string,
  image?: Photo,
  album?: string,
  mode: ClubEvent['mode'] = 'presencial',
): ClubEvent => ({
  slug,
  title,
  type,
  startsAt: `${day}T${from}:00-05:00`,
  endsAt: `${day}T${to}:00-05:00`,
  mode,
  ...(mode !== 'virtual' && { place: 'FIEC, lugar por confirmar' }),
  summary,
  ...(image && { image }),
  ...(album && { album }),
  isMock: true,
});

export const events: ClubEvent[] = [
  event('hackathon-2025', 'Hackathon interno', 'hackathon', '2025-08-22', '09:00', '19:00',
    'Equipos de estudiantes desarrollaron un prototipo en un día y lo presentaron al final.',
    scene('equipo'), 'hackathon-2025'),
  event('visita-fiec', 'Recorrido por los laboratorios', 'charla', '2025-10-09', '10:00', '12:00',
    'Recorrido por la FIEC para conocer sus laboratorios y las líneas de trabajo del club.',
    photo('club-fiec'), 'visita-fiec'),
  event('primer-agente', 'Construye tu primer agente', 'taller', '2026-05-18', '16:00', '18:00',
    'Taller práctico para conectar un modelo de lenguaje con herramientas externas.',
    scene('taller'), 'taller-de-agentes'),
  event('vision-en-produccion', 'Visión por computador en producción', 'charla', '2026-05-24', '17:00', '18:30',
    'Qué cambia cuando un modelo de visión sale del cuaderno y atiende casos reales.',
    scene('auditorio'), undefined, 'hibrido'),
  event('visita-de-induccion', 'Inducción para nuevos miembros', 'convocatoria', '2026-06-02', '15:00', '17:00',
    'Presentación del club, de las áreas de trabajo y de los proyectos abiertos.',
    scene('companeros')),
  event('taller-de-agentes', 'Agentes con n8n y modelos de lenguaje', 'taller', '2027-05-14', '16:00', '18:00',
    'Armaremos un flujo que lee un correo, consulta un documento y prepara una respuesta. Trae tu laptop; no hace falta experiencia previa.',
    scene('laboratorio')),
  event('charla-de-datos', 'Cómo se evalúa un modelo', 'charla', '2027-05-21', '17:00', '18:30',
    'Métricas, conjuntos de prueba y errores frecuentes al decidir si un modelo sirve.',
    scene('auditorio'), undefined, 'virtual'),
  event('hackathon-de-ia', 'Hackathon de IA y datos', 'hackathon', '2027-06-04', '09:00', '19:00',
    'Un día para formar equipo, resolver un reto con datos y presentar el resultado.',
    scene('equipo'), undefined, 'hibrido'),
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
