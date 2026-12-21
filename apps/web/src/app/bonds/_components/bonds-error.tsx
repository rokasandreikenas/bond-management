import { Button } from '@/components/ui/button';
import { describeError } from '@/utils/describe-error';
import TableMessage from './table-message';

type BondsErrorProps = {
  error: Error;
  onRetry: () => void;
  retrying: boolean;
};

const BondsError = ({ error, onRetry, retrying }: BondsErrorProps) => {
  return (
    <TableMessage
      alert
      title="Couldn’t load bonds"
      description={describeError(error)}
      action={
        <Button
          variant="outline"
          className="h-9 rounded-full px-5"
          onClick={onRetry}
          disabled={retrying}
        >
          {retrying ? 'Retrying…' : 'Retry'}
        </Button>
      }
    />
  );
};

export default BondsError;
