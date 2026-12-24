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
