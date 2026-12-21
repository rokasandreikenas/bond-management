import type { BondStatus } from '@bond/contract';

export const STATUS_LABELS: Record<BondStatus, string> = {
  live: 'Live',
  matured: 'Matured',
};

export const StatusBadge = ({ status }: { status: BondStatus }) => (
  <span className="flex items-center gap-2 text-sm leading-[18px]">
    <span
      aria-hidden
      className={`size-[7px] shrink-0 rounded-full ${status === 'live' ? 'bg-live' : 'bg-dim'}`}
    />
    <span className={status === 'live' ? 'text-text' : 'text-muted'}>
      {STATUS_LABELS[status]}
    </span>
  </span>
);
