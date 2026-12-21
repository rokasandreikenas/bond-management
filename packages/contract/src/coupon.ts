import { z } from 'zod';
import { amount, isoDate } from './fields.js';

export const couponSchema = z.strictObject({
  no: z.int({ error: 'Must be a whole number' }).positive(),
  payAt: isoDate,
  totalPayment: amount,
});

export type Coupon = z.output<typeof couponSchema>;
