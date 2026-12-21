'use client';

import { NAME_FILTER_MIN_LENGTH } from '@bond/contract';
import { useId, useState } from 'react';
import { LuSearch } from 'react-icons/lu';
import { useDebounceCallback } from 'usehooks-ts';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { effectiveName } from '@/utils/search-params';

const DEBOUNCE_MS = 300;

type NameSearchProps = {
  value: string;
  onChange: (name: string) => void;
};

const NameSearch = ({ value, onChange }: NameSearchProps) => {
  const id = useId();
  const [draft, setDraft] = useState(value);
  const [synced, setSynced] = useState(value);
  const commit = useDebounceCallback(onChange, DEBOUNCE_MS);

  // The URL changed without typing (back button, "Clear filters"): show it.
  if (value !== synced) {
    setSynced(value);
    if (effectiveName(draft) !== value) setDraft(value);
  }

  const handleChange = (next: string) => {
    setDraft(next);
    const name = effectiveName(next);
    if (name === value) commit.cancel();
    else commit(name);
  };

  const length = draft.trim().length;
  const tooShort = length > 0 && length < NAME_FILTER_MIN_LENGTH;

  return (
    <div className="relative w-full sm:w-[380px]">
      <label htmlFor={id} className="sr-only">
        Search by name
      </label>
      <InputGroup className="h-12 gap-3 rounded-full bg-card px-[18px]">
        <InputGroupAddon className="p-0">
          <LuSearch aria-hidden className="size-4 text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          type="search"
          value={draft}
          onChange={(event) => handleChange(event.target.value)}
          placeholder="Search by name"
          autoComplete="off"
          aria-describedby={tooShort ? `${id}-hint` : undefined}
          className="h-full px-0 text-[15px] leading-[18px] md:text-[15px]"
        />
      </InputGroup>
      {tooShort && (
        <p
          id={`${id}-hint`}
          className="absolute top-full left-[18px] mt-1.5 text-[13px] leading-4 text-muted-foreground"
        >
          Type at least {NAME_FILTER_MIN_LENGTH} characters to search
        </p>
      )}
    </div>
  );
};

export default NameSearch;
