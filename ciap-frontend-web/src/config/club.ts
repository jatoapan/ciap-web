import type { Achievement, Area } from '@/types/domain';

/** Confirmados en el brief. */
export const achievements: Achievement[] = [
  { title: '3.º Mejor Club ESPOL', period: '2024–2025' },
  { title: '3.º Mejor Club ESPOL', period: '2025–2026' },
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
