/**
 * Contenido real con ejemplos donde aún falta. Decide por secciones: en cuanto una tiene
 * algo publicado, sus ejemplos desaparecen, así lo real y lo inventado nunca van juntos en una lista.
 */
import type { Content } from '../content';
import { isUpcoming } from '../schedule';
import { adaptContent, type RawContent } from './adapter';

export function mixContent(raw: RawContent, mocks: Content, now: Date): { content: Content; pending: string[] } {
  const real = adaptContent(raw, mocks);
  const pending: string[] = [];
  const fill = <T>(name: string, own: T[], examples: T[], isFilled = own.length > 0): T[] => {
    if (isFilled) return own;
    pending.push(name);
    return [...own, ...examples];
  };

  const examples = mocks.events.filter(({ slug }) => !real.events.some((event) => event.slug === slug));
  // Basta con haber anunciado un evento una vez: al terminar, la agenda no vuelve a los de ejemplo.
  const hasAnnounced = raw.events.some(({ createdAt, endsAt }) => Date.parse(createdAt) < Date.parse(endsAt));
  const hasPast = real.events.some((event) => !isUpcoming(event, now));
  const events = [
    ...real.events,
    ...fill('Próximos eventos', [], examples.filter((event) => isUpcoming(event, now)), hasAnnounced),
    ...fill('Eventos pasados', [], examples.filter((event) => !isUpcoming(event, now)), hasPast),
  ];

  const byStatus = (list: Content['members'], graduated: boolean) => list.filter((member) => member.graduated === graduated);
  const content: Content = {
    ...real,
    events,
    projects: fill('Proyectos', real.projects, mocks.projects),
    members: [
      ...fill('Miembros activos', byStatus(real.members, false), byStatus(mocks.members, false)),
      ...fill('Graduados', byStatus(real.members, true), byStatus(mocks.members, true)),
    ],
    boards: fill('Directivas', real.boards, mocks.boards),
    partners: fill('Aliados', real.partners, mocks.partners),
    clubPhotos: fill('Vida en el club', real.clubPhotos, mocks.clubPhotos),
  };
  if (!raw.recruitment) pending.push('Convocatoria');
  if (!raw.metrics) pending.push('El club en cifras');

  const usesPhotos = ['Próximos eventos', 'Eventos pasados', 'Vida en el club'].some((name) => pending.includes(name));
  return { content: { ...content, creditedPhotos: usesPhotos ? mocks.creditedPhotos : [] }, pending };
}
