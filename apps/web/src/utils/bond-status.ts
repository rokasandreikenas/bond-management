import type { BondStatus } from '@bond/contract';

export const STATUS_LABELS: Record<BondStatus, string> = {
  live: 'Live',
  matured: 'Matured',
};
