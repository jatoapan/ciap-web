import { expect, it } from 'vitest';
import { recruitmentState } from '../../src/lib/recruitment';

const dates = { opensAt: '2027-05-03T00:00:00-05:00', closesAt: '2027-05-15T23:59:00-05:00' };

it.each([
  ['2027-05-02T23:59:00-05:00', 'pronto'],
  ['2027-05-03T00:00:00-05:00', 'abierta'],
  ['2027-05-15T23:59:00-05:00', 'abierta'],
  ['2027-05-16T00:00:00-05:00', 'cerrada'],
])('convocatoria el %s: %s', (now, state) => {
  expect(recruitmentState(dates, new Date(now))).toBe(state);
});
