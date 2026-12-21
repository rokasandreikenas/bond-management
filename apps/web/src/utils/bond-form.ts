import {
  createBondSchema,
  type CreateBond,
  type CreateBondInput,
  type Currency,
  type InterestInterval,
} from '@bond/contract';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Resolver, ResolverOptions } from 'react-hook-form';
import type { BondFormValues, CouponFormValues } from '@/types/bond-form';

const DAY_MS = 24 * 60 * 60 * 1000;

export const EMPTY_BOND_FORM: BondFormValues = {
  name: '',
  ticker: '',
  countryCode: '',
  currency: '',
  nominalValue: '',
  totalSupply: '',
  interestRate: '',
  interestInterval: 'annual',
  issuedAt: '',
  matureAt: '',
  reference: '',
  coupons: [],
};

export const INTERVAL_LABELS: Record<InterestInterval, string> = {
  annual: 'Annual',
  semiannual: 'Semiannual',
  quarterly: 'Quarterly',
  monthly: 'Monthly',
};

export const emptyCoupon = (no: number): CouponFormValues => ({
  no: String(no),
  payAt: '',
  totalPayment: '',
});

export const toIsoDate = (date: string) =>
  date ? `${date}T00:00:00.000Z` : '';

export const toCreateBondInput = (values: BondFormValues): CreateBondInput => ({
  ...values,
  // An unpicked currency is sent as-is so the schema reports it.
  currency: values.currency as Currency,
  issuedAt: toIsoDate(values.issuedAt),
  matureAt: toIsoDate(values.matureAt),
  coupons:
    values.coupons.length > 0
      ? values.coupons.map((coupon) => ({
          no: Number(coupon.no),
          payAt: toIsoDate(coupon.payAt),
          totalPayment: coupon.totalPayment,
        }))
      : undefined,
});

// The form is checked by the same schema as the API, so client and server errors share paths.
export const bondFormResolver: Resolver<BondFormValues, unknown, CreateBond> = (
  values,
  context,
  options,
) =>
  zodResolver(createBondSchema)(
    toCreateBondInput(values),
    context,
    // Same fields and refs; only the value types differ.
    options as unknown as ResolverOptions<CreateBondInput>,
  );

export const daysBetween = (from: string, to: string) => {
  const days = (Date.parse(to) - Date.parse(from)) / DAY_MS;
  return Number.isNaN(days) ? undefined : Math.round(days);
};

const FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  ticker: 'Ticker',
  countryCode: 'Country',
  currency: 'Currency',
  nominalValue: 'Nominal value',
  totalSupply: 'Total supply',
  interestRate: 'Interest rate',
  interestInterval: 'Interest interval',
  issuedAt: 'Issue date',
  matureAt: 'Maturity date',
  reference: 'Reference',
  coupons: 'Coupons',
};

const COUPON_FIELD_LABELS: Record<string, string> = {
  no: '№',
  payAt: 'payment date',
  totalPayment: 'total payment',
};

// coupons.3.payAt → "Coupon 4, payment date"
export const fieldLabel = (path: string) => {
  const [field = '', index, couponField] = path.split('.');
  if (field === 'coupons' && index !== undefined && couponField) {
    return `Coupon ${Number(index) + 1}, ${COUPON_FIELD_LABELS[couponField] ?? couponField}`;
  }
  return FIELD_LABELS[field] ?? path;
};

const FIELD_ORDER = Object.keys(FIELD_LABELS);
const COUPON_FIELD_ORDER = Object.keys(COUPON_FIELD_LABELS);

const sortKey = (path: string) => {
  const [field = '', index = '-1', couponField = ''] = path.split('.');
  return [
    FIELD_ORDER.indexOf(field),
    Number(index),
    COUPON_FIELD_ORDER.indexOf(couponField),
  ];
};

const comparePaths = (a: string, b: string) => {
  const x = sortKey(a);
  const y = sortKey(b);
  const i = x.findIndex((value, j) => value !== y[j]);
  return i === -1 ? 0 : x[i]! - y[i]!;
};

const isLeafError = (value: object): value is { message: string } =>
  'message' in value && typeof value.message === 'string';

// Paths of every field with an error, in form order; `root` (server-wide errors) is left out.
export const errorPaths = (errors: object, prefix = ''): string[] => {
  const paths = Object.entries(errors).flatMap(([key, value]) => {
    if (key === 'ref' || (key === 'root' && !prefix)) return [];
    if (typeof value !== 'object' || value === null) return [];
    // A field array's own error sits under `root`: report it as the array itself.
    const path = key === 'root' ? prefix.slice(0, -1) : `${prefix}${key}`;
    if (isLeafError(value)) return [path];
    return errorPaths(value, `${path}.`);
  });
  return prefix ? paths : paths.toSorted(comparePaths);
};
