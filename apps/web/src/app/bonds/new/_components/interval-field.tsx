'use client';

import { INTEREST_INTERVALS, INTERVAL_DAYS } from '@bond/contract';
import { useId } from 'react';
import { Controller } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useBondForm } from '@/hooks/use-bond-form';
import { INTERVAL_LABELS } from '@/utils/bond-form';

const IntervalField = () => {
  const labelId = useId();
  const { control } = useBondForm();

  return (
    <Controller
      control={control}
      name="interestInterval"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel id={labelId}>Interest interval</FieldLabel>
          <ToggleGroup
            ref={field.ref}
            type="single"
            aria-labelledby={labelId}
            value={field.value}
            // A single toggle group can be cleared; an interval is always needed.
            onValueChange={(value) => value && field.onChange(value)}
            className="w-full gap-1 rounded-[10px] border bg-card p-1"
          >
            {INTEREST_INTERVALS.map((interval) => (
              <ToggleGroupItem
                key={interval}
                value={interval}
                className="h-10 grow basis-0 rounded-[7px] text-sm leading-[18px] font-normal text-muted-foreground hover:bg-transparent hover:text-foreground data-[state=on]:bg-primary data-[state=on]:font-semibold data-[state=on]:text-primary-foreground"
              >
                {INTERVAL_LABELS[interval]} · {INTERVAL_DAYS[interval]}d
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
};

export default IntervalField;
