'use client';

import { useRouter } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { ApiError } from '@/api/client';
import PageContainer from '@/components/layout/page-container';
import { useCreateBondMutation } from '@/queries/bonds';
import type { BondFormPath } from '@/types/bond-form';
import { bondFormResolver, EMPTY_BOND_FORM } from '@/utils/bond-form';
import { describeError } from '@/utils/describe-error';
import BondSummaryCard from './bond-summary-card';
import CouponSchedule from './coupon-schedule';
import EconomicsSection from './economics-section';
import ErrorSummary from './error-summary';
import FormActions from './form-actions';
import InstrumentSection from './instrument-section';
import PageHeading from './page-heading';
import TimelineSection from './timeline-section';

const CreateBondForm = () => {
  const router = useRouter();
  const form = useForm({
    resolver: bondFormResolver,
    defaultValues: EMPTY_BOND_FORM,
  });
  const createBond = useCreateBondMutation();

  const showServerErrors = (error: Error) => {
    const fieldErrors =
      error instanceof ApiError ? error.errors.filter((e) => e.path) : [];
    if (fieldErrors.length === 0) {
      form.setError('root.server', { message: describeError(error) });
      return;
    }
    // 422 and 409 point at fields by path, e.g. coupons.3.payAt.
    fieldErrors.forEach(({ path, rule, message }, i) =>
      form.setError(
        path as BondFormPath,
        { type: rule, message },
        { shouldFocus: i === 0 },
      ),
    );
  };

  const onSubmit = form.handleSubmit((bond) =>
    createBond
      .mutateAsync(bond)
      .then(() => router.push('/bonds'), showServerErrors),
  );

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={onSubmit}>
        <PageContainer>
          <PageHeading />
          <ErrorSummary />
          <div className="flex flex-col gap-14 lg:flex-row lg:items-start">
            <div className="flex grow basis-0 flex-col gap-11">
              <InstrumentSection />
              <EconomicsSection />
              <TimelineSection />
            </div>
            <BondSummaryCard />
          </div>
          <CouponSchedule />
        </PageContainer>
        <FormActions pending={form.formState.isSubmitting} />
      </form>
    </FormProvider>
  );
};

export default CreateBondForm;
