'use client';

import { useWatch } from 'react-hook-form';
import { useBondForm } from '@/hooks/use-bond-form';
import { bondPreview } from '@/utils/bond-preview';
import { formatDecimal, formatMoney } from '@/utils/format';
import SummaryLine from './summary-line';

const PLACEHOLDER = '—';
const WATCHED = [
  'currency',
  'nominalValue',
  'totalSupply',
  'interestRate',
  'interestInterval',
  'coupons',
] as const;

const BondSummaryCard = () => {
  const { control } = useBondForm();
  const [
    currency,
    nominalValue,
    totalSupply,
    interestRate,
    interestInterval,
    coupons,
  ] = useWatch({ control, name: WATCHED });
  const { totalNominal, annualInterest, perCoupon } = bondPreview({
    currency,
    nominalValue,
    totalSupply,
    interestRate,
    interestInterval,
  });
  const money = (value: string | undefined) =>
    value ? formatMoney(value, currency) : PLACEHOLDER;

  return (
    <aside
      aria-label="Bond summary"
      className="relative flex shrink-0 flex-col gap-7 overflow-clip rounded-md border-[1.5px] border-primary bg-accent p-7 lg:sticky lg:top-8 lg:w-86"
    >
      <div className="flex flex-col gap-2">
        <p className="text-[13px] leading-4 font-medium tracking-[0.06em] text-muted-foreground uppercase">
          Total nominal
        </p>
        <p className="font-display text-[40px] leading-11 break-all tabular-nums">
          {money(totalNominal)}
        </p>
        <p className="text-sm leading-[18px] text-muted-foreground">
          {totalNominal
            ? `${formatDecimal(totalSupply)} units × ${formatMoney(nominalValue, currency)}`
            : 'Nominal value × total supply'}
        </p>
      </div>
      <dl className="flex flex-col border-b border-muted-foreground/20">
        <SummaryLine label="Annual interest" value={money(annualInterest)} />
        <SummaryLine
          label="Per coupon"
          value={
            perCoupon
              ? `${perCoupon.rounded ? '≈ ' : ''}${money(perCoupon.value)}`
              : PLACEHOLDER
          }
        />
        <SummaryLine
          label="Coupons"
          value={`${coupons.length} · ${interestInterval}`}
        />
      </dl>
      <svg
        aria-hidden
        viewBox="0 0 420 420"
        className="pointer-events-none absolute -right-[290px] -bottom-[300px] size-[420px]"
      >
        <circle
          cx="210"
          cy="210"
          r="170"
          fill="none"
          strokeWidth="56"
          className="stroke-primary/35"
        />
      </svg>
    </aside>
  );
};

export default BondSummaryCard;
