import { Button } from '@/components/ui/button';
import TableMessage from './table-message';

type PageOutOfRangeProps = {
  page: number;
  onFirstPage: () => void;
};

const PageOutOfRange = ({ page, onFirstPage }: PageOutOfRangeProps) => {
  return (
    <TableMessage
      title={`Page ${page} is past the last page`}
      action={
        <Button
          variant="outline"
          className="h-9 rounded-full px-5"
          onClick={onFirstPage}
        >
          Go to the first page
        </Button>
      }
    />
  );
};

export default PageOutOfRange;
