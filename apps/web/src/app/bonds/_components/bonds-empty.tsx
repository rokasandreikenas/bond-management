import Link from 'next/link';
import { Button } from '@/components/ui/button';
import TableMessage from './table-message';

type BondsEmptyProps = {
  filtered: boolean;
  onClearFilters: () => void;
};

const BondsEmpty = ({ filtered, onClearFilters }: BondsEmptyProps) =>
  filtered ? (
    <TableMessage
      title="No bonds match these filters"
      description="Try a different name or include more statuses."
      action={
        <Button
          variant="outline"
          className="h-9 rounded-full px-5"
          onClick={onClearFilters}
        >
          Clear filters
        </Button>
      }
    />
  ) : (
    <TableMessage
      title="No bonds yet"
      action={
        <Button asChild variant="outline" className="h-9 rounded-full px-5">
          <Link href="/bonds/new">Issue the first bond</Link>
        </Button>
      }
    />
  );

export default BondsEmpty;
