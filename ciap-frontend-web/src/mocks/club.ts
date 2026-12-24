import type { Album, BoardPeriod, ClubProfile, Member, Recruitment } from '@/types/domain';
import { photo, scene } from './photos';

/** Propuesta: la directiva de CIAP debe aprobar la misión y la visión, y confirmar la historia, antes de publicar. */
export const profile: ClubProfile = {
  isMock: true,
  history: [
    {
      period: '2021',
      title: 'Fundación',
      description: 'El club empieza en la Facultad de Ingeniería en Electricidad y Computación.',
      isMock: true,
    },
    {
      period: '2023',
      title: 'Primer PreCIAP',
      description: 'Programa de inducción y formación para estudiantes que quieren ingresar.',
      isMock: true,
    },
    {
      period: '2024–2025',
      title: '3.º Mejor Club ESPOL',
      description: 'Reconocimiento entre los clubes estudiantiles de ESPOL.',
    },
    {
      period: '2025–2026',
      title: '3.º Mejor Club ESPOL',
      description: 'El club mantiene el puesto por segundo periodo seguido.',
    },
  ],
  mission:
    'Formar talento en inteligencia artificial y tecnología mediante la práctica, los proyectos propios y el conocimiento compartido.',
  vision:
    'Ser una cuna de talento donde crezcan profesionales, emprendimientos y encuentros de tecnología que aporten a Ecuador, dentro y fuera de ESPOL.',
};

const roles = ['Tutor', 'Presidente', 'Vicepresidente', 'Tesorera', 'Secretaria'];
/** Cada periodo puede tener cargos propios. Desde 2027–2028 se suman 'Community manager' y 'Webmaster'. */
const board = (period: string, extra: string[] = []): BoardPeriod => ({
  period,
  members: [...roles, ...extra].map((role) => ({
    role,
    name: 'Nombre por confirmar',
    career: role === 'Tutor' ? 'Facultad por confirmar' : 'Carrera por confirmar',
    isMock: true,
  })),
});

/** La primera es la vigente. */
export const boards: BoardPeriod[] = [board('2026–2027'), board('2025–2026'), board('2024–2025')];

const people: [career: string, graduated?: boolean][] = [
  ['Computación'],
  ['Ciencia de datos'],
  ['Computación'],
  ['Telemática'],
  ['Mecatrónica'],
  ['Ciencia de datos'],
  ['Computación'],
  ['Telemática'],
  ['Computación', true],
  ['Ciencia de datos', true],
  ['Telemática', true],
  ['Computación', true],
];
export const members: Member[] = people.map(([career, graduated = false], index) => ({
  name: `Miembro de ejemplo ${index + 1}`,
  career,
  graduated,
  isMock: true,
}));

/** Títulos de ejemplo. Las fotos son de ESPOL o escenas generadas con IA, no de actos del club. */
export const albums: Album[] = [
  {
    slug: 'i3awards',
    title: 'Premiación i3Awards',
    category: 'i3awards',
    year: 2026,
    photos: [scene('auditorio'), photo('club-monumento')],
    isMock: true,
  },
  {
    slug: 'taller-de-agentes',
    title: 'Taller de agentes',
    category: 'talleres',
    year: 2026,
    photos: [scene('taller'), scene('laboratorio')],
    isMock: true,
  },
  {
    slug: 'hackathon-2025',
    title: 'Hackathon interno',
    category: 'hackathones',
    year: 2025,
    photos: [scene('equipo'), scene('companeros'), scene('laboratorio')],
    isMock: true,
  },
  {
    slug: 'visita-fiec',
    title: 'Recorrido por la FIEC',
    category: 'delegaciones',
    year: 2025,
    photos: [photo('club-campus'), photo('club-fiec')],
    isMock: true,
  },
];

export const recruitment: Recruitment = {
  period: '2027-1',
  opensAt: '2027-05-03T00:00:00-05:00',
  closesAt: '2027-05-15T23:59:00-05:00',
  isMock: true,
};
