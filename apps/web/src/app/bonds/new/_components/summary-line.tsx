type SummaryLineProps = {
  label: string;
  value: string;
};

const SummaryLine = ({ label, value }: SummaryLineProps) => {
  return (
    <div className="flex justify-between gap-4 border-t border-muted-foreground/20 py-3 text-sm leading-[18px]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
};

export default SummaryLine;
