import { defaultTexts, type Texts } from '@/config/texts';
import type { BoardPeriod, Member, Recruitment } from '@/types/domain';

/** Los predeterminados más dos momentos de la historia que CIAP aún debe confirmar. */
export const texts: Texts = {
  ...defaultTexts,
  about: {
    ...defaultTexts.about,
    history: [
      {
        period: '2021',
        title: 'Fundación',
        description: 'El club empieza en la Facultad de Ingeniería en Electricidad y Computación.',
      },
      {
        period: '2023',
        title: 'Primer PreCIAP',
        description: 'Programa de inducción y formación para estudiantes que quieren ingresar.',
      },
      ...defaultTexts.about.history,
    ],
  },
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
  ['Ciencia de Datos e Inteligencia Artificial'],
  ['Computación'],
  ['Telemática'],
  ['Mecatrónica'],
  ['Ciencia de Datos e Inteligencia Artificial'],
  ['Computación'],
  ['Telemática'],
  ['Computación', true],
  ['Ciencia de Datos e Inteligencia Artificial', true],
  ['Telemática', true],
  ['Computación', true],
];
export const members: Member[] = people.map(([career, graduated = false], index) => ({
  name: `Miembro de ejemplo ${index + 1}`,
  career,
  faculty: career === 'Mecatrónica' ? 'FIMCP' : 'FIEC',
  graduated,
  isMock: true,
}));

export const recruitment: Recruitment = {
  period: '2027-1',
  opensAt: '2027-05-03T00:00:00-05:00',
  closesAt: '2027-05-15T23:59:00-05:00',
  isMock: true,
};
