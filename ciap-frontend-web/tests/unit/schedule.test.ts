import { describe, expect, it } from 'vitest';
import { formatEventDate, formatEventSpan, formatMonth, pastEvents, upcomingEvents } from '../../src/lib/data/schedule';
import type { ClubEvent } from '../../src/types/domain';

const event = (slug: string, startsAt: string, endsAt: string): ClubEvent => ({
  slug,
  startsAt,
  endsAt,
  title: slug,
  category: 'taller',
  audience: 'publico',
  place: 'FIEC',
  summary: '',
  photos: [],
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

  it('escribe el rango de un evento de varios días', () => {
    const span = (startsAt: string, endsAt: string) => formatEventSpan({ startsAt, endsAt });
    expect(span('2027-06-04T09:00:00-05:00', '2027-06-06T19:00:00-05:00')).toEqual({
      date: 'Del 4 al 6 de junio de 2027',
      time: 'Empieza a las 09:00 y termina a las 19:00',
      until: 'hasta el 6 de junio',
    });
    expect(span('2027-05-31T09:00:00-05:00', '2027-06-01T19:00:00-05:00').date).toBe('Del 31 de mayo al 1 de junio de 2027');
    expect(span('2027-12-31T20:00:00-05:00', '2028-01-01T02:00:00-05:00').date).toBe('Del 31 de diciembre de 2027 al 1 de enero de 2028');
    // En UTC serían dos días; en Guayaquil es uno.
    expect(span('2027-03-02T18:00:00-05:00', '2027-03-02T21:00:00-05:00')).not.toHaveProperty('until');
  });

  it('escribe el mes de un proyecto', () => {
    expect(formatMonth('2026-01')).toBe('Enero de 2026');
  });
});
