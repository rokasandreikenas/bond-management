'use client';

import { generateSchedule } from '@bond/contract';
import { LuArrowDownRight, LuPlus } from 'react-icons/lu';
import { useFieldArray } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { useBondForm } from '@/hooks/use-bond-form';
import { emptyCoupon, toIsoDate } from '@/utils/bond-form';
import { formatDate } from '@/utils/format';
import CouponRow from './coupon-row';
import CouponTotal from './coupon-total';
import FormSection from './form-section';

const CouponSchedule = () => {
  const { control, getValues, setValue, trigger, formState } = useBondForm();
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'coupons',
  });
  const listError =
    formState.errors.coupons?.root?.message ??
    formState.errors.coupons?.message;

  const addRow = () => append(emptyCoupon(fields.length + 1));

  const removeRow = (index: number) => {
    remove(index);
    getValues('coupons').forEach((coupon, i) => {
      if (coupon.no !== String(i + 1))
        setValue(`coupons.${i}.no`, String(i + 1));
    });
  };

  const generate = async () => {
    const { issuedAt, matureAt, interestInterval } = getValues();
    if (!issuedAt || !matureAt) {
      await trigger(['issuedAt', 'matureAt'], { shouldFocus: true });
      return;
    }
    const schedule = generateSchedule({
      issuedAt: toIsoDate(issuedAt),
      matureAt: toIsoDate(matureAt),
      interestInterval,
    });
    replace(
      schedule.map(({ no, payAt }) => ({
        ...emptyCoupon(no),
        payAt: formatDate(payAt),
      })),
    );
  };

  return (
    <FormSection
      number="04"
      title="Coupon schedule"
      action={
        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" size="pill" onClick={addRow}>
            <LuPlus aria-hidden className="size-3.5" />
            Add row
          </Button>
          <Button type="button" size="pill" onClick={generate}>
            Generate schedule
            <LuArrowDownRight aria-hidden className="size-3.5" />
          </Button>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <div className="flex min-w-[720px] flex-col">
          {/* Each input carries its own label; this header is for sighted users. */}
          <div
            aria-hidden
            className="flex h-9 items-center gap-4 text-[13px] leading-4 font-medium text-muted-foreground"
          >
            <span className="w-24 shrink-0">№</span>
            <span className="w-75 shrink-0">Payment date</span>
            <span className="grow basis-0">Total payment</span>
            <span className="w-35 shrink-0 text-right">Days from issue</span>
            <span className="w-11 shrink-0" />
          </div>
          {fields.length === 0 && (
            <p className="py-6 text-sm leading-[18px] text-muted-foreground">
              No coupons yet. Generate a schedule from the timeline or add rows
              by hand.
            </p>
          )}
          {fields.map((field, index) => (
            <CouponRow key={field.id} index={index} onRemove={removeRow} />
          ))}
          {fields.length > 0 && <CouponTotal />}
        </div>
      </div>
      {listError && (
        <p role="alert" className="text-[13px] leading-[18px] text-destructive">
          {listError}
        </p>
      )}
    </FormSection>
  );
};

export default CouponSchedule;
