import type { BondSortField } from '@bond/contract';
import { LuArrowDown, LuArrowUp, LuChevronsUpDown } from 'react-icons/lu';
import { Button } from '@/components/ui/button';
import { TableHead } from '@/components/ui/table';
import type { SortState } from '@/types/bond-list';
import { cn } from '@/utils/cn';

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
  className,
}: SortHeaderProps) => {
  const active = sort === field;
  const ArrowIcon = order === 'asc' ? LuArrowUp : LuArrowDown;
  return (
    <TableHead
      aria-sort={
        active ? (order === 'asc' ? 'ascending' : 'descending') : 'none'
      }
      className={cn('px-0 text-right', className)}
    >
      <Button
        variant="ghost"
        onClick={() => onSort?.(field)}
        disabled={!onSort}
        className={cn(
          'h-auto gap-1.5 rounded-sm p-0 text-[13px] leading-4 font-medium text-muted-foreground hover:bg-transparent hover:text-foreground disabled:opacity-100',
          active && 'text-foreground',
        )}
      >
        {label}
        {active ? (
          <ArrowIcon aria-hidden className="size-3 text-primary" />
        ) : (
          <LuChevronsUpDown aria-hidden className="size-3" />
        )}
      </Button>
    </TableHead>
  );
};

export default SortHeader;
