import type { BondSortField } from '@bond/contract';
import type { ReactNode } from 'react';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { SortState } from '@/types/bond-list';
import { cn } from '@/utils/cn';
import SortHeader from './sort-header';

type BondTableProps = SortState & {
  onSort?: (field: BondSortField) => void;
  busy?: boolean;
  /** Rows are from the previous query while the next one loads. */
  stale?: boolean;
  children: ReactNode;
};

const BondTable = ({ busy, stale, children, ...sortProps }: BondTableProps) => {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table
        aria-label="Bonds"
        aria-busy={busy}
        className="min-w-[1040px] table-fixed text-left tabular-nums [&_th]:h-12 [&_th]:text-[13px] [&_th]:leading-4 [&_th]:text-muted-foreground"
      >
        <colgroup>
          <col className="w-[72px]" />
          <col />
          <col className="w-[110px]" />
          <col className="w-[130px]" />
          <col className="w-[150px]" />
          <col className="w-[104px]" />
          <col className="w-[116px]" />
          <col className="w-[152px]" />
        </colgroup>
        <TableHeader className="bg-card">
          <TableRow className="hover:bg-transparent">
            <TableHead className="pr-0 pl-6">#</TableHead>
            <TableHead className="px-0">Name</TableHead>
            <TableHead className="px-0">Ticker</TableHead>
            <TableHead className="px-0 text-right">Total supply</TableHead>
            <SortHeader
              {...sortProps}
              field="nominalValue"
              label="Nominal value"
            />
            <TableHead className="pr-0 pl-9">Currency</TableHead>
            <TableHead className="px-0">Status</TableHead>
            <SortHeader
              {...sortProps}
              field="issuedAt"
              label="Issue date"
              className="pr-6"
            />
          </TableRow>
        </TableHeader>
        <TableBody className={cn('transition-opacity', stale && 'opacity-50')}>
          {children}
        </TableBody>
      </Table>
    </div>
  );
};

export default BondTable;
