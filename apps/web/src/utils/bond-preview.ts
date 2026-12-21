import {
  INTERVAL_DAYS,
  MINOR_UNITS,
  multiplyDecimals,
  percentOf,
  scaleDecimal,
} from '@bond/contract';
import type { BondFormValues } from '@/types/bond-form';

const DAY_COUNT_BASIS = 360n;
const DEFAULT_MINOR_UNITS = 2;

type PreviewInput = Pick<
  BondFormValues,
  | 'currency'
  | 'nominalValue'
  | 'totalSupply'
  | 'interestRate'
  | 'interestInterval'
>;

// Figures for the summary card. Only the per-coupon amount can need rounding.
export const bondPreview = ({
  currency,
  nominalValue,
  totalSupply,
  interestRate,
  interestInterval,
}: PreviewInput) => {
  const minorUnits = currency ? MINOR_UNITS[currency] : DEFAULT_MINOR_UNITS;
  const totalNominal = multiplyDecimals(nominalValue, totalSupply, minorUnits);
  const annualInterest =
    totalNominal && percentOf(totalNominal, interestRate, minorUnits);
  const perCoupon =
    annualInterest &&
    scaleDecimal(
      annualInterest,
      BigInt(INTERVAL_DAYS[interestInterval]),
      DAY_COUNT_BASIS,
      minorUnits,
    );
  return { totalNominal, annualInterest, perCoupon };
};
