import type { BondStatus } from '@bond/contract';
import NameSearch from './name-search';
import StatusFilter from './status-filter';

type BondFiltersProps = {
  name: string;
  onNameChange: (name: string) => void;
  status: readonly BondStatus[];
  onStatusChange: (status: BondStatus[]) => void;
  total?: number;
};

const BondFilters = ({
  name,
  onNameChange,
  status,
  onStatusChange,
  total,
}: BondFiltersProps) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <NameSearch value={name} onChange={onNameChange} />
      <StatusFilter value={status} onChange={onStatusChange} />
      <p
        aria-live="polite"
        className="ml-auto text-sm leading-[18px] text-muted-foreground"
      >
        {total !== undefined &&
          `${total} ${total === 1 ? 'result' : 'results'}`}
      </p>
    </div>
  );
};

export default BondFilters;
