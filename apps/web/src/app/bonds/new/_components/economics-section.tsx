'use client';

import { useWatch } from 'react-hook-form';
import { useBondForm } from '@/hooks/use-bond-form';
import { currencySymbol } from '@/utils/format';
import FormSection from './form-section';
import IntervalField from './interval-field';
import TextField from './text-field';

const EconomicsSection = () => {
  const { control } = useBondForm();
  const currency = useWatch({ control, name: 'currency' });

  return (
    <FormSection number="02" title="Economics">
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_160px]">
        <TextField
          name="nominalValue"
          label="Nominal value"
          inputMode="decimal"
          prefix={currencySymbol(currency)}
        />
        <TextField
          name="totalSupply"
          label="Total supply"
          inputMode="numeric"
          suffix="units"
        />
        <TextField
          name="interestRate"
          label="Interest rate"
          inputMode="decimal"
          suffix="% p.a."
        />
      </div>
      <IntervalField />
    </FormSection>
  );
};

export default EconomicsSection;
