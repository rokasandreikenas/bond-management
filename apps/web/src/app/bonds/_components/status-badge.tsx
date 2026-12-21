import type { BondStatus } from '@bond/contract';
import { Badge } from '@/components/ui/badge';
import { STATUS_LABELS } from '@/utils/bond-status';
import { cn } from '@/utils/cn';

const StatusBadge = ({ status }: { status: BondStatus }) => {
  const live = status === 'live';
  return (
    <Badge
      variant="ghost"
      className={cn(
        'h-auto gap-2 p-0 text-sm leading-[18px] font-normal hover:bg-transparent',
        live ? 'text-foreground' : 'text-muted-foreground',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-[7px] shrink-0 rounded-full',
          live ? 'bg-live' : 'bg-dim',
        )}
      />
      {STATUS_LABELS[status]}
    </Badge>
  );
};

export default StatusBadge;
