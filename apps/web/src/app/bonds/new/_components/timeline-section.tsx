import FormSection from './form-section';
import TextField from './text-field';

const TimelineSection = () => {
  return (
    <FormSection number="03" title="Timeline">
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField name="issuedAt" label="Issue date" type="date" />
        <TextField name="matureAt" label="Maturity date" type="date" />
      </div>
    </FormSection>
  );
};

export default TimelineSection;
