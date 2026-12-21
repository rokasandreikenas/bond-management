import { z } from 'zod';
import { checkBondRules } from './bond-rules.js';
import { couponSchema } from './coupon.js';
import { CURRENCIES, INTEREST_INTERVALS } from './enums.js';
import { amount, interestRate, isoDate, totalSupply } from './fields.js';

export const MAX_COUPONS = 1200;

const bondObject = z.strictObject({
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
});

export type CreateBondInput = z.input<typeof bondObject>;
export type CreateBond = z.output<typeof bondObject>;

export const createBondSchema = bondObject.superRefine(checkBondRules);
