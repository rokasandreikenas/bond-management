import { z } from 'zod';
import { CURRENCIES, INTEREST_INTERVALS, type Currency } from './enums.js';
import {
  compareDecimal,
  integerDigits,
  isDecimal,
  scaleOf,
} from './decimal.js';

export const MINOR_UNITS: Record<Currency, number> = {
  EUR: 2,
  USD: 2,
  GBP: 2,
};

export const MAX_COUPONS = 1200;
const MAX_INTEGER_DIGITS = 18;
const RATE_SCALE = 4;

const rule = (name: string, error: string) => ({
  error,
  params: { rule: name },
});

const decimal = z.string().refine(isDecimal, {
  ...rule('decimal', 'Must be a number, e.g. 100.00'),
  abort: true,
});

const amount = decimal
  .refine((value) => integerDigits(value) <= MAX_INTEGER_DIGITS, {
    ...rule(
      'maxDigits',
      `At most ${MAX_INTEGER_DIGITS} digits before the point`,
    ),
    abort: true,
  })
  .refine(
    (value) => compareDecimal(value, '0') > 0,
    rule('positive', 'Must be greater than 0'),
  );

const interestRate = decimal
  .refine(
    (value) => scaleOf(value) <= RATE_SCALE,
    rule('maxScale', `At most ${RATE_SCALE} decimal places`),
  )
  .refine(
    (value) => compareDecimal(value, '0') > 0,
    rule('positive', 'Must be greater than 0'),
  )
  .refine(
    (value) => compareDecimal(value, '100') <= 0,
    rule('max', 'Must be at most 100'),
  );

const totalSupply = z
  .string()
  .refine(
    (value) => /^[1-9]\d{0,17}$/.test(value),
    rule('wholeUnits', 'Must be a whole number greater than 0'),
  );

const isoDate = z.iso.datetime({
  error: 'Must be an ISO date, e.g. 2026-09-01T00:00:00.000Z',
});

export const couponSchema = z.strictObject({
  no: z.int({ error: 'Must be a whole number' }).positive(),
  payAt: isoDate,
  totalPayment: amount,
});

export const createBondSchema = z
  .strictObject({
    name: z
      .string()
      .trim()
      .min(1, { error: 'Name is required' })
      .max(256, { error: 'At most 256 characters' }),
    ticker: z
      .string()
      .regex(/^[A-Z0-9]{0,14}$/, {
        error: 'Up to 14 uppercase letters or digits',
      })
      .optional()
      .transform((value) => value || undefined),
    countryCode: z
      .string()
      .regex(/^[A-Z]{2}$/, { error: 'Two uppercase letters, e.g. LT' }),
    currency: z.enum(CURRENCIES, { error: 'Must be EUR, USD or GBP' }),
    nominalValue: amount,
    totalSupply,
    interestInterval: z.enum(INTEREST_INTERVALS, {
      error: 'Must be annual, semiannual, quarterly or monthly',
    }),
    interestRate,
    issuedAt: isoDate,
    matureAt: isoDate,
    reference: z
      .string()
      .trim()
      .min(1, { error: 'Reference is required' })
      .max(128, { error: 'At most 128 characters' }),
    coupons: z
      .array(couponSchema)
      .min(1, { error: 'Add at least one coupon or leave the schedule out' })
      .max(MAX_COUPONS, { error: `At most ${MAX_COUPONS} coupons` })
      .optional(),
  })
  .superRefine(
    (bond, ctx) =>
      checkBond(bond, (path, name, message) =>
        ctx.addIssue({ code: 'custom', path, message, params: { rule: name } }),
      ),
    { when: (payload) => isRecord(payload.value) },
  );

export type CreateBondInput = z.input<typeof createBondSchema>;
export type CreateBond = z.output<typeof createBondSchema>;

type Fail = (path: (string | number)[], rule: string, message: string) => void;
type RawCoupon = { no?: unknown; payAt?: unknown; totalPayment?: unknown };
type RawBond = {
  currency?: unknown;
  nominalValue?: unknown;
  issuedAt?: unknown;
  matureAt?: unknown;
  coupons?: unknown;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCurrency = (value: unknown): value is Currency =>
  CURRENCIES.some((currency) => currency === value);

const time = (value: unknown) =>
  typeof value === 'string' ? Date.parse(value) : Number.NaN;

const checkBond = (bond: RawBond, fail: Fail) => {
  const coupons: RawCoupon[] = Array.isArray(bond.coupons)
    ? bond.coupons.map((coupon) => (isRecord(coupon) ? coupon : {}))
    : [];

  checkMinorUnits(bond, coupons, fail);
  checkCouponNumbers(coupons, fail);
  checkTimeline(bond, coupons, fail);
};

const checkMinorUnits = (bond: RawBond, coupons: RawCoupon[], fail: Fail) => {
  if (!isCurrency(bond.currency)) return;

  const minorUnits = MINOR_UNITS[bond.currency];
  const message = `${bond.currency} allows at most ${minorUnits} decimal places`;
  const tooPrecise = (value: unknown) =>
    typeof value === 'string' &&
    isDecimal(value) &&
    scaleOf(value) > minorUnits;

  if (tooPrecise(bond.nominalValue)) {
    fail(['nominalValue'], 'minorUnit', message);
  }
  coupons.forEach((coupon, i) => {
    if (tooPrecise(coupon.totalPayment)) {
      fail(['coupons', i, 'totalPayment'], 'minorUnit', message);
    }
  });
};

const checkCouponNumbers = (coupons: RawCoupon[], fail: Fail) => {
  const isPermutation = coupons
    .map((coupon) => coupon.no)
    .toSorted((a, b) => Number(a) - Number(b))
    .every((no, i) => no === i + 1);

  coupons.forEach((coupon, i) => {
    if (coupon.no === i + 1) return;
    if (isPermutation) {
      fail(
        ['coupons', i, 'no'],
        'couponsSorted',
        'Coupons must be sorted by №',
      );
    } else {
      fail(
        ['coupons', i, 'no'],
        'couponsNoSequential',
        'Coupon № must start at 1 and be sequential',
      );
    }
  });
};

const checkTimeline = (bond: RawBond, coupons: RawCoupon[], fail: Fail) => {
  const issuedAt = time(bond.issuedAt);
  const matureAt = time(bond.matureAt);

  if (matureAt <= Date.now()) {
    fail(['matureAt'], 'isInFuture', 'Maturity date must be in the future');
  }
  if (issuedAt >= matureAt) {
    fail(
      ['matureAt'],
      'isAfterIssueDate',
      'Maturity date must be after the issue date',
    );
  }

  let previousPayAt = Number.NaN;
  coupons.forEach((coupon, i) => {
    const payAt = time(coupon.payAt);
    if (payAt <= issuedAt) {
      fail(
        ['coupons', i, 'payAt'],
        'isAfterIssueDate',
        'Payment date must be after the issue date',
      );
    }
    if (payAt <= previousPayAt) {
      fail(
        ['coupons', i, 'payAt'],
        'couponsPayAtAscending',
        'Payment date must be after the previous coupon',
      );
    }
    previousPayAt = payAt;
  });

  if (coupons.some((coupon) => time(coupon.payAt) > matureAt)) {
    fail(
      ['matureAt'],
      'isAfterCouponDates',
      'Maturity date must be on or after every coupon payment date',
    );
  }
};
