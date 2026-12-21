import type { BondDto, BondSortField, SortOrder } from '@bond/contract';
import type { ReactNode } from 'react';
import { SortArrowIcon, SortableIcon } from '@/components/icons';
import { formatDate, formatDecimal } from '@/lib/format';
import { StatusBadge } from './status-badge';

const COLUMN_COUNT = 8;
const headCell = 'h-12 text-[13px] leading-4 font-medium text-muted';
const bodyCell = 'h-15 text-[15px] leading-[18px]';

export type SortState = { sort: BondSortField; order: SortOrder };

type SortHeaderProps = SortState & {
  field: BondSortField;
  label: string;
  onSort?: (field: BondSortField) => void;
  className?: string;
};

const SortHeader = ({
  field,
  label,
  sort,
  order,
  onSort,
  className = '',
}: SortHeaderProps) => {
  const active = sort === field;
  return (
    <th
      scope="col"
      aria-sort={
        active ? (order === 'asc' ? 'ascending' : 'descending') : 'none'
      }
      className={`${headCell} text-right ${className}`}
    >
      <button
        type="button"
        onClick={() => onSort?.(field)}
        disabled={!onSort}
        className={`inline-flex items-center gap-1.5 rounded-sm hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${active ? 'text-text' : ''}`}
      >
        {label}
        {active ? (
          <SortArrowIcon direction={order} className="text-primary" />
        ) : (
          <SortableIcon />
        )}
      </button>
    </th>
  );
};

type BondTableProps = SortState & {
  onSort?: (field: BondSortField) => void;
  busy?: boolean;
  /** Rows are from the previous query while the next one loads. */
  stale?: boolean;
  children: ReactNode;
};

export const BondTable = ({
  busy,
  stale,
  children,
  ...sortProps
}: BondTableProps) => (
  <div className="overflow-x-auto rounded-md border border-border">
    <table
      aria-label="Bonds"
      aria-busy={busy}
      className="w-full min-w-[1040px] table-fixed border-collapse text-left tabular-nums"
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
      <thead className="border-b border-border bg-surface">
        <tr>
          <th scope="col" className={`${headCell} pl-6`}>
            #
          </th>
          <th scope="col" className={headCell}>
            Name
          </th>
          <th scope="col" className={headCell}>
            Ticker
          </th>
          <th scope="col" className={`${headCell} text-right`}>
            Total supply
          </th>
          <SortHeader
            {...sortProps}
            field="nominalValue"
            label="Nominal value"
          />
          <th scope="col" className={`${headCell} pl-9`}>
            Currency
          </th>
          <th scope="col" className={headCell}>
            Status
          </th>
          <SortHeader
            {...sortProps}
            field="issuedAt"
            label="Issue date"
            className="pr-6"
          />
        </tr>
      </thead>
      <tbody
        className={`transition-opacity ${stale ? 'opacity-50' : ''} [&>tr:last-child]:border-b-0`}
      >
        {children}
      </tbody>
    </table>
  </div>
);

export const BondRow = ({
  bond,
  rowNumber,
}: {
  bond: BondDto;
  rowNumber: number;
}) => (
  <tr className="border-b border-border">
    <td className={`${bodyCell} pl-6 text-muted`}>{rowNumber}</td>
    <td className={`${bodyCell} truncate pr-4 font-medium`} title={bond.name}>
      {bond.name}
    </td>
    <td className="h-15 text-[13px] leading-4 font-medium tracking-[0.04em] text-muted">
      {bond.ticker ?? (
        <>
          <span aria-hidden>—</span>
          <span className="sr-only">No ticker</span>
        </>
      )}
    </td>
    <td className={`${bodyCell} text-right`}>
      {formatDecimal(bond.totalSupply)}
    </td>
    <td className={`${bodyCell} text-right font-medium`}>
      {formatDecimal(bond.nominalValue)}
    </td>
    <td className={`${bodyCell} pl-9 text-muted`}>{bond.currency}</td>
    <td className={bodyCell}>
      <StatusBadge status={bond.status} />
    </td>
    <td className={`${bodyCell} pr-6 text-right text-muted`}>
      <time dateTime={bond.issuedAt}>{formatDate(bond.issuedAt)}</time>
    </td>
  </tr>
);

const SkeletonBar = ({ className }: { className: string }) => (
  <span
    className={`block h-3 animate-pulse rounded-full bg-border ${className}`}
  />
);

export const SkeletonRows = ({ count }: { count: number }) =>
  Array.from({ length: count }, (_, i) => (
    <tr key={i} aria-hidden className="border-b border-border">
      <td className={`${bodyCell} pl-6`}>
        <SkeletonBar className="w-4" />
      </td>
      <td className={bodyCell}>
        <SkeletonBar className={i % 2 ? 'w-40' : 'w-52'} />
      </td>
      <td className={bodyCell}>
        <SkeletonBar className="w-14" />
      </td>
      <td className={bodyCell}>
        <SkeletonBar className="ml-auto w-12" />
      </td>
      <td className={bodyCell}>
        <SkeletonBar className="ml-auto w-16" />
      </td>
      <td className={`${bodyCell} pl-9`}>
        <SkeletonBar className="w-9" />
      </td>
      <td className={bodyCell}>
        <SkeletonBar className="w-12" />
      </td>
      <td className={`${bodyCell} pr-6`}>
        <SkeletonBar className="ml-auto w-20" />
      </td>
    </tr>
  ));

export const MessageRow = ({
  children,
  alert,
}: {
  children: ReactNode;
  alert?: boolean;
}) => (
  <tr>
    <td colSpan={COLUMN_COUNT} className="px-6 py-20">
      <div
        role={alert ? 'alert' : undefined}
        className="flex flex-col items-center gap-3 text-center"
      >
        {children}
      </div>
    </td>
  </tr>
);
