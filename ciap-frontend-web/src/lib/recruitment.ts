import type { Recruitment } from '@/types/domain';

export type RecruitmentState = 'abierta' | 'pronto' | 'cerrada';

/** `pronto`: ya hay fecha y aún no abre. `cerrada`: terminó y no hay otra fecha. */
export function recruitmentState(
  { opensAt, closesAt }: Pick<Recruitment, 'opensAt' | 'closesAt'>,
  now: Date,
): RecruitmentState {
  if (now.getTime() > Date.parse(closesAt)) return 'cerrada';
  return now.getTime() < Date.parse(opensAt) ? 'pronto' : 'abierta';
}
