import type { IsoDate } from '@/shared/lib/date';

import { getStatus, type Warranty, type WarrantyStatus } from './warranty';

export type WarrantySummary = Record<WarrantyStatus['kind'], number>;

export function summarize(
  items: readonly Pick<Warranty, 'expiresOn'>[],
  today: IsoDate,
): WarrantySummary {
  const summary: WarrantySummary = { active: 0, expiring: 0, expired: 0 };
  for (const { expiresOn } of items) summary[getStatus(expiresOn, today).kind] += 1;
  return summary;
}
