'use client';

import {
  BOND_STATUSES,
  NAME_FILTER_MIN_LENGTH,
  type BondStatus,
} from '@bond/contract';
import { useEffect, useId, useState } from 'react';
import { CheckIcon, SearchIcon } from '@/components/icons';
import { STATUS_LABELS } from './status-badge';

const DEBOUNCE_MS = 300;

/** The name the API would filter by for this input: trimmed, or none if too short. */
const effectiveName = (input: string) => {
  const trimmed = input.trim();
  return trimmed.length >= NAME_FILTER_MIN_LENGTH ? trimmed : '';
};

type NameSearchProps = {
  value: string;
  onChange: (name: string) => void;
  disabled?: boolean;
};

export const NameSearch = ({ value, onChange, disabled }: NameSearchProps) => {
  const id = useId();
  const [draft, setDraft] = useState(value);
  const [synced, setSynced] = useState(value);

  // The URL changed without typing (back button, "Clear filters"): show it.
  if (value !== synced) {
    setSynced(value);
    if (effectiveName(draft) !== value) setDraft(value);
  }

  useEffect(() => {
    const next = effectiveName(draft);
    if (next === value) return;
    const timer = setTimeout(() => onChange(next), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, value, onChange]);

  const tooShort =
    draft.trim().length > 0 && draft.trim().length < NAME_FILTER_MIN_LENGTH;

  return (
    <div className="relative w-full sm:w-[380px]">
      <label htmlFor={id} className="sr-only">
        Search by name
      </label>
      <div className="flex h-12 items-center gap-3 rounded-full border border-border bg-surface px-[18px] focus-within:border-primary">
        <SearchIcon className="shrink-0 text-muted" />
        <input
          id={id}
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          disabled={disabled}
          placeholder="Search by name"
          autoComplete="off"
          aria-describedby={tooShort ? `${id}-hint` : undefined}
          className="min-w-0 flex-1 bg-transparent text-[15px] leading-[18px] text-text placeholder:text-muted focus:outline-none"
        />
      </div>
      {tooShort && (
        <p
          id={`${id}-hint`}
          className="absolute top-full left-[18px] mt-1.5 text-[13px] leading-4 text-muted"
        >
          Type at least {NAME_FILTER_MIN_LENGTH} characters to search
        </p>
      )}
    </div>
  );
};

type StatusFilterProps = {
  value: readonly BondStatus[];
  onChange: (statuses: BondStatus[]) => void;
  disabled?: boolean;
};

export const StatusFilter = ({
  value,
  onChange,
  disabled,
}: StatusFilterProps) => {
  const selected = value.length > 0 ? value : BOND_STATUSES;

  const toggle = (status: BondStatus) =>
    onChange(
      BOND_STATUSES.filter((s) =>
        s === status ? !selected.includes(s) : selected.includes(s),
      ),
    );

  return (
    <fieldset className="flex items-center gap-2 sm:pl-3">
      <legend className="sr-only">Status</legend>
      <span aria-hidden className="pr-1 text-sm leading-[18px] text-muted">
        Status
      </span>
      {BOND_STATUSES.map((status) => {
        const pressed = selected.includes(status);
        const isLast = pressed && selected.length === 1;
        return (
          <button
            key={status}
            type="button"
            aria-pressed={pressed}
            disabled={disabled || isLast}
            title={isLast ? 'At least one status stays selected' : undefined}
            onClick={() => toggle(status)}
            className={`flex h-9 items-center gap-2 rounded-full border pr-4 text-sm leading-[18px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed ${
              pressed
                ? 'border-primary bg-primary-tint pl-3.5'
                : 'border-border pl-4 text-muted hover:border-muted hover:text-text'
            }`}
          >
            {pressed && <CheckIcon />}
            {STATUS_LABELS[status]}
          </button>
        );
      })}
    </fieldset>
  );
};
