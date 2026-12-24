import type { ClubEvent } from '@/types/domain';

const time = (iso: string) => new Date(iso).getTime();

/** Un evento es próximo hasta que termina, así no desaparece mientras ocurre. */
export const isUpcoming = (event: Pick<ClubEvent, 'endsAt'>, now: Date) =>
  time(event.endsAt) > now.getTime();

export const upcomingEvents = (events: ClubEvent[], now: Date) =>
  events
    .filter((event) => isUpcoming(event, now))
    .sort((a, b) => time(a.startsAt) - time(b.startsAt));

export const pastEvents = (events: ClubEvent[], now: Date) =>
  events
    .filter((event) => !isUpcoming(event, now))
    .sort((a, b) => time(b.startsAt) - time(a.startsAt));

const zone = { timeZone: 'America/Guayaquil' } as const;
const part = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('es-EC', { ...options, ...zone }).format(new Date(iso));

export const formatEventDate = (iso: string) => ({
  day: part(iso, { day: '2-digit' }),
  month: part(iso, { month: 'short' }).replace('.', ''),
  year: part(iso, { year: 'numeric' }),
  time: part(iso, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  full: part(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
});

const day = (iso: string) => new Intl.DateTimeFormat('en-CA', zone).format(new Date(iso));
const long = { day: 'numeric', month: 'long', year: 'numeric' } as const;

/** Fecha y hora de un evento, que puede durar varios días. */
export function formatEventSpan({ startsAt, endsAt }: Pick<ClubEvent, 'startsAt' | 'endsAt'>) {
  const [start, end] = [formatEventDate(startsAt), formatEventDate(endsAt)];
  if (day(startsAt) === day(endsAt)) return { date: start.full, time: `${start.time} a ${end.time}` };
  const sameMonth = day(startsAt).slice(0, 7) === day(endsAt).slice(0, 7);
  const sameYear = start.year === end.year;
  const from = part(startsAt, sameMonth ? { day: 'numeric' } : sameYear ? { day: 'numeric', month: 'long' } : long);
  return {
    date: `Del ${from} al ${part(endsAt, long)}`,
    time: `Empieza a las ${start.time} y termina a las ${end.time}`,
    /** Para tarjetas que ya muestran el primer día. */
    until: `hasta el ${part(endsAt, { day: 'numeric', month: 'long' })}`,
  };
}

/** Mes y año de un proyecto a partir de AAAA-MM. */
export const formatMonth = (date: string) => {
  const text = part(`${date.slice(0, 7)}-15T12:00:00Z`, { month: 'long', year: 'numeric' });
  return text.charAt(0).toUpperCase() + text.slice(1);
};
