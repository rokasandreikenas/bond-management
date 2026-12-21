import { Skeleton } from '@/components/ui/skeleton';
import { TableCell, TableRow } from '@/components/ui/table';
import { cn } from '@/utils/cn';

// Bar widths per column, so the placeholder reads like the table it stands in for.
const BARS = [
  'w-4',
  'w-48',
  'w-14',
  'ml-auto w-12',
  'ml-auto w-16',
  'w-9',
  'w-12',
  'ml-auto w-20',
];
const CELL_PADDING = ['pl-6', '', '', '', '', 'pl-9', '', 'pr-6'];

const SkeletonRows = ({ count }: { count: number }) => {
  return Array.from({ length: count }, (_, row) => (
    <TableRow key={row} aria-hidden className="hover:bg-transparent">
      {BARS.map((bar, column) => (
        <TableCell
          key={column}
          className={cn('h-15 p-0', CELL_PADDING[column])}
        >
          <Skeleton
            className={cn(
              'h-3 rounded-full bg-border',
              bar,
              column === 1 && row % 2 === 1 && 'w-40',
            )}
          />
        </TableCell>
      ))}
    </TableRow>
  ));
};

export default SkeletonRows;
