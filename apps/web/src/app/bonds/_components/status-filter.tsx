'use client';

import { BOND_STATUSES, type BondStatus } from '@bond/contract';
import { useId } from 'react';
import { LuCheck } from 'react-icons/lu';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { STATUS_LABELS } from '@/utils/bond-status';

type StatusFilterProps = {
  value: readonly BondStatus[];
  onChange: (statuses: BondStatus[]) => void;
};

const StatusFilter = ({ value, onChange }: StatusFilterProps) => {
  const labelId = useId();
  const selected = value.length > 0 ? value : BOND_STATUSES;

  const handleChange = (next: string[]) => {
    const statuses = BOND_STATUSES.filter((s) => next.includes(s));
    if (statuses.length > 0) onChange(statuses);
  };

  return (
    <div className="flex items-center gap-2 sm:pl-3">
      <span
        id={labelId}
        className="pr-1 text-sm leading-[18px] text-muted-foreground"
      >
        Status
      </span>
      <ToggleGroup
        type="multiple"
        aria-labelledby={labelId}
        value={[...selected]}
        onValueChange={handleChange}
      >
        {BOND_STATUSES.map((status) => {
          const pressed = selected.includes(status);
          return (
            <ToggleGroupItem
              key={status}
              value={status}
              // The last selected status can't be cleared: no status means no results.
              disabled={pressed && selected.length === 1}
              className="h-9 gap-2 rounded-full border border-border px-4 leading-[18px] text-muted-foreground hover:bg-transparent hover:text-foreground disabled:opacity-100 aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:pl-3.5 aria-pressed:text-foreground data-[state=on]:bg-accent"
            >
              {pressed && <LuCheck aria-hidden className="size-3" />}
              {STATUS_LABELS[status]}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </div>
  );
};

export default StatusFilter;
