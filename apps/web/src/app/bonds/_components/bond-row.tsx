import type { BondDto } from '@bond/contract';
import { TableCell, TableRow } from '@/components/ui/table';
import { cn } from '@/utils/cn';
import { formatDate, formatDecimal } from '@/utils/format';
import StatusBadge from './status-badge';

const cell = 'h-15 p-0 text-[15px] leading-[18px]';

type BondRowProps = { bond: BondDto; rowNumber: number };

const BondRow = ({ bond, rowNumber }: BondRowProps) => {
  return (
    <TableRow>
      <TableCell className={cn(cell, 'pl-6 text-muted-foreground')}>
        {rowNumber}
      </TableCell>
      <TableCell
        className={cn(cell, 'truncate pr-4 font-medium')}
        title={bond.name}
      >
        {bond.name}
      </TableCell>
      <TableCell className="h-15 p-0 text-[13px] leading-4 font-medium tracking-[0.04em] text-muted-foreground">
        {bond.ticker ?? (
          <>
            <span aria-hidden>—</span>
            <span className="sr-only">No ticker</span>
          </>
        )}
      </TableCell>
      <TableCell className={cn(cell, 'text-right')}>
        {formatDecimal(bond.totalSupply)}
      </TableCell>
      <TableCell className={cn(cell, 'text-right font-medium')}>
        {formatDecimal(bond.nominalValue)}
      </TableCell>
      <TableCell className={cn(cell, 'pl-9 text-muted-foreground')}>
        {bond.currency}
      </TableCell>
      <TableCell className={cell}>
        <StatusBadge status={bond.status} />
      </TableCell>
      <TableCell className={cn(cell, 'pr-6 text-right text-muted-foreground')}>
        <time dateTime={bond.issuedAt}>{formatDate(bond.issuedAt)}</time>
      </TableCell>
    </TableRow>
  );
};

export default BondRow;
