'use client';

import type { ReactNode } from 'react';
import { Controller } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { useBondForm } from '@/hooks/use-bond-form';
import type { BondFormTextPath } from '@/types/bond-form';
import { cn } from '@/utils/cn';

type TextFieldProps = {
  name: BondFormTextPath;
  label: string;
  type?: 'text' | 'date';
  inputMode?: 'decimal' | 'numeric';
  optional?: boolean;
  uppercase?: boolean;
  readOnly?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  // Coupon cells: shorter, with the label only for screen readers.
  compact?: boolean;
  className?: string;
};

const TextField = ({
  name,
  label,
  type = 'text',
  inputMode,
  optional,
  uppercase,
  readOnly,
  prefix,
  suffix,
  compact,
  className,
}: TextFieldProps) => {
  const { control } = useBondForm();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <div className={cn('flex justify-between', compact && 'sr-only')}>
            <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            {optional && (
              <span className="text-[13px] leading-4 text-muted-foreground/70">
                Optional
              </span>
            )}
          </div>
          <InputGroup
            className={cn(
              'h-12 gap-2.5 rounded-[10px] bg-card px-4 text-foreground dark:bg-card',
              compact && 'h-11 px-3.5',
              readOnly && 'bg-transparent dark:bg-transparent',
            )}
          >
            {prefix && (
              <InputGroupAddon className="p-0 text-[15px] font-normal">
                {prefix}
              </InputGroupAddon>
            )}
            <InputGroupInput
              {...field}
              id={field.name}
              type={type}
              inputMode={inputMode}
              readOnly={readOnly}
              autoComplete="off"
              aria-invalid={fieldState.invalid}
              onChange={(event) =>
                field.onChange(
                  uppercase
                    ? event.target.value.toUpperCase()
                    : event.target.value,
                )
              }
              className={cn(
                'h-full px-0 text-[15px] leading-[18px] tabular-nums md:text-[15px] [&::-webkit-calendar-picker-indicator]:opacity-60',
                uppercase && 'tracking-[0.04em]',
                readOnly && 'font-semibold',
              )}
            />
            {suffix && (
              <InputGroupAddon
                align="inline-end"
                className="p-0 text-sm font-normal"
              >
                {suffix}
              </InputGroupAddon>
            )}
          </InputGroup>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
};

export default TextField;
