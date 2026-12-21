import { CURRENCIES } from '@bond/contract';
import { COUNTRY_OPTIONS } from '@/utils/countries';
import FormSection from './form-section';
import SelectField from './select-field';
import TextField from './text-field';

const CURRENCY_OPTIONS = CURRENCIES.map((currency) => ({
  value: currency,
  label: currency,
}));

const InstrumentSection = () => {
  return (
    <FormSection number="01" title="Instrument">
      <TextField name="name" label="Name" />
      <div className="grid gap-4 sm:grid-cols-[1fr_140px_140px]">
        <TextField name="ticker" label="Ticker" optional uppercase />
        <SelectField
          name="countryCode"
          label="Country"
          options={COUNTRY_OPTIONS}
        />
        <SelectField
          name="currency"
          label="Currency"
          options={CURRENCY_OPTIONS}
        />
      </div>
      <TextField name="reference" label="Reference" />
    </FormSection>
  );
};

export default InstrumentSection;
