'use client';

import { LuTrash2 } from 'react-icons/lu';
import { useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { useBondForm } from '@/hooks/use-bond-form';
import { daysBetween } from '@/utils/bond-form';
import { cn } from '@/utils/cn';
import { currencySymbol, formatDecimal } from '@/utils/format';
import TextField from './text-field';

type CouponRowProps = {
  index: number;
  onRemove: (index: number) => void;
};

const CouponRow = ({ index, onRemove }: CouponRowProps) => {
  const { control } = useBondForm();
  const [issuedAt, payAt, currency] = useWatch({
    control,
    name: ['issuedAt', `coupons.${index}.payAt`, 'currency'],
  });
  const days = daysBetween(issuedAt, payAt);
  const number = index + 1;

  return (
    <div className="flex items-start gap-4 py-2">
      <TextField
        name={`coupons.${index}.no`}
        label={`Coupon ${number}, №`}
        readOnly
        compact
        className="w-24 shrink-0"
      />
      <TextField
        name={`coupons.${index}.payAt`}
        label={`Coupon ${number}, payment date`}
        type="date"
        compact
        className="w-75 shrink-0"
      />
      <TextField
        name={`coupons.${index}.totalPayment`}
        label={`Coupon ${number}, total payment`}
        inputMode="decimal"
        prefix={currencySymbol(currency)}
        compact
        className="grow basis-0"
      />
      <span
        className={cn(
          'flex h-11 w-35 shrink-0 items-center justify-end text-sm leading-[18px] text-muted-foreground tabular-nums',
          days !== undefined && days <= 0 && 'text-destructive',
        )}
      >
        {days === undefined
          ? ''
          : `${days < 0 ? '−' : ''}${formatDecimal(String(Math.abs(days)))}`}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Remove coupon ${number}`}
        onClick={() => onRemove(index)}
        className="size-11 shrink-0 rounded-[10px] text-muted-foreground"
      >
        <LuTrash2 aria-hidden />
      </Button>
    </div>
  );
};

export default CouponRow;
