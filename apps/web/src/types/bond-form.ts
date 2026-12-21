import type { Currency, InterestInterval } from '@bond/contract';
import type { FieldPath, FieldPathByValue } from 'react-hook-form';

// What the inputs hold: dates as YYYY-MM-DD, everything typed as a string.
export type CouponFormValues = {
  no: string;
  payAt: string;
  totalPayment: string;
};

export type BondFormValues = {
  name: string;
  ticker: string;
  countryCode: string;
  currency: Currency | '';
  nominalValue: string;
  totalSupply: string;
  interestRate: string;
  interestInterval: InterestInterval;
  issuedAt: string;
  matureAt: string;
  reference: string;
  coupons: CouponFormValues[];
};

export type BondFormPath = FieldPath<BondFormValues>;

export type BondFormTextPath = FieldPathByValue<BondFormValues, string>;
