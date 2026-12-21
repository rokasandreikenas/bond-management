import { useId, type ReactNode } from 'react';

type FormSectionProps = {
  number: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
};

const FormSection = ({ number, title, action, children }: FormSectionProps) => {
  const id = useId();

  return (
    <section aria-labelledby={id} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-3">
        <h2
          id={id}
          className="flex items-baseline gap-3 font-display text-2xl leading-7.5 font-normal"
        >
          <span className="text-[15px] leading-[18px] text-muted-foreground">
            {number}
          </span>
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
};

export default FormSection;
