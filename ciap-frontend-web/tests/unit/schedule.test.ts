import { describe, expect, it } from 'vitest';
import { formatEventDate, pastEvents, upcomingEvents } from '../../src/lib/data/schedule';
import type { ClubEvent } from '../../src/types/domain';

const event = (slug: string, startsAt: string, endsAt: string): ClubEvent => ({
  slug,
  startsAt,
  endsAt,
  title: slug,
  type: 'taller',
  mode: 'presencial',
  place: 'FIEC',
  summary: '',
});
const events = [
  event('b', '2027-03-02T16:00:00-05:00', '2027-03-02T18:00:00-05:00'),
  event('a', '2027-03-01T16:00:00-05:00', '2027-03-01T18:00:00-05:00'),
  event('c', '2027-03-03T16:00:00-05:00', '2027-03-03T18:00:00-05:00'),
];
const slugs = (list: ClubEvent[]) => list.map((item) => item.slug);

describe('agenda', () => {
  it('ordena próximos por cercanía y pasados del más reciente al más antiguo', () => {
    const now = new Date('2027-03-02T20:00:00-05:00');
    expect(slugs(upcomingEvents(events, now))).toEqual(['c']);
    expect(slugs(pastEvents(events, now))).toEqual(['b', 'a']);
    expect(slugs(upcomingEvents(events, new Date('2027-01-01T00:00:00Z')))).toEqual(['a', 'b', 'c']);
  });

  it('mantiene como próximo un evento en curso', () => {
    const now = new Date('2027-03-02T17:00:00-05:00');
    expect(slugs(upcomingEvents(events, now))).toEqual(['b', 'c']);
  });

  it('muestra la fecha de Guayaquil aunque en UTC ya sea el día siguiente', () => {
    const date = formatEventDate('2027-03-03T01:30:00Z');
    expect([date.day, date.month, date.time]).toEqual(['02', 'mar', '20:30']);
  });
});
