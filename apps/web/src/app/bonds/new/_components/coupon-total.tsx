'use client';

import { isDecimal, sumDecimals } from '@bond/contract';
import { useWatch } from 'react-hook-form';
import { useBondForm } from '@/hooks/use-bond-form';
import { formatMoney } from '@/utils/format';

const MIN_SCALE = 2;

const CouponTotal = () => {
  const { control } = useBondForm();
  const [coupons, currency] = useWatch({
    control,
    name: ['coupons', 'currency'],
  });
  const amounts = coupons
    .map((coupon) => coupon.totalPayment)
    .filter(isDecimal);
  const total =
    amounts.length > 0 ? sumDecimals(amounts, MIN_SCALE) : undefined;
  const lastPayAt = coupons.findLast((coupon) => coupon.payAt)?.payAt;
  const count = `${coupons.length} ${coupons.length === 1 ? 'coupon' : 'coupons'}`;

  return (
    <div className="mt-2 flex items-center gap-4 border-t pt-4 text-sm leading-[18px]">
      <p className="w-103 shrink-0 text-muted-foreground">
        {lastPayAt ? `${count} · last payment ${lastPayAt}` : count}
      </p>
      <p className="grow basis-0 pl-3.5 text-[15px] font-semibold tabular-nums">
        {total ? formatMoney(total, currency) : '—'}
      </p>
      <span className="w-50 shrink-0" />
    </div>
  );
};

export default CouponTotal;
