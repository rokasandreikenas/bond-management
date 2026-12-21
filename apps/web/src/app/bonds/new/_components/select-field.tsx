'use client';

import { Controller } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useBondForm } from '@/hooks/use-bond-form';
import type { BondFormTextPath } from '@/types/bond-form';

type SelectFieldProps = {
  name: BondFormTextPath;
  label: string;
  options: { value: string; label: string }[];
};

const SelectField = ({ name, label, options }: SelectFieldProps) => {
  const { control } = useBondForm();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Select
            name={field.name}
            value={field.value}
            onValueChange={field.onChange}
          >
            <SelectTrigger
              ref={field.ref}
              id={field.name}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
              className="w-full rounded-[10px] bg-card pr-3.5 pl-4 text-[15px] text-foreground data-[size=default]:h-12 dark:bg-card"
            >
              {/* The trigger shows the code; the list shows names too. */}
              <SelectValue placeholder="Select">{field.value}</SelectValue>
            </SelectTrigger>
            <SelectContent position="popper" className="max-h-72">
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
};

export default SelectField;
