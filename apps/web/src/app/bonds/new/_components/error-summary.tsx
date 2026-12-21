'use client';

import { Fragment } from 'react';
import { LuCircleAlert } from 'react-icons/lu';

import { useBondForm } from '@/hooks/use-bond-form';
import type { BondFormPath } from '@/types/bond-form';
import { errorPaths, fieldLabel } from '@/utils/bond-form';

const ErrorSummary = () => {
  const { formState, setFocus } = useBondForm();
  const paths = formState.submitCount > 0 ? errorPaths(formState.errors) : [];
  const serverMessage = formState.errors.root?.server?.message;

  if (paths.length === 0 && !serverMessage) {
    return null;
  }

  return (
    <div
      role="alert"
      className="flex items-start gap-3.5 rounded-md border border-destructive/45 px-5.5 py-4.5"
    >
      <LuCircleAlert aria-hidden className="size-5 shrink-0 text-destructive" />
      <div className="flex flex-col gap-1.5">
        <p className="text-[15px] leading-[18px] font-semibold">
          {paths.length > 0
            ? `${paths.length} ${paths.length === 1 ? 'field needs' : 'fields need'} attention`
            : 'The bond was not issued'}
        </p>
        <p className="text-sm leading-5.5 text-muted-foreground">
          {paths.length > 0
            ? paths.map((path, i) => (
                <Fragment key={path}>
                  {i > 0 && ' · '}
                  <button
                    type="button"
                    onClick={() => setFocus(path as BondFormPath)}
                    className="text-foreground underline-offset-4 hover:underline"
                  >
                    {fieldLabel(path)}
                  </button>
                </Fragment>
              ))
            : serverMessage}
        </p>
      </div>
    </div>
  );
};

export default ErrorSummary;
