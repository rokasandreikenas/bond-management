import { z } from 'zod';
import {
  compareDecimal,
  integerDigits,
  isDecimal,
  scaleOf,
} from './decimal.js';

const MAX_INTEGER_DIGITS = 18;
const RATE_SCALE = 4;

const rule = (name: string, error: string) => ({
  error,
  params: { rule: name },
});

const isPositive = (value: string) => compareDecimal(value, '0') > 0;

const decimal = z.string().refine(isDecimal, {
  ...rule('decimal', 'Must be a number, e.g. 100.00'),
  abort: true,
});

export const amount = decimal
  .refine((value) => integerDigits(value) <= MAX_INTEGER_DIGITS, {
    ...rule(
      'maxDigits',
      `At most ${MAX_INTEGER_DIGITS} digits before the point`,
    ),
    abort: true,
  })
  .refine(isPositive, rule('positive', 'Must be greater than 0'));

export const interestRate = decimal
  .refine(
    (value) => scaleOf(value) <= RATE_SCALE,
    rule('maxScale', `At most ${RATE_SCALE} decimal places`),
  )
  .refine(isPositive, rule('positive', 'Must be greater than 0'))
  .refine(
    (value) => compareDecimal(value, '100') <= 0,
    rule('max', 'Must be at most 100'),
  );

export const totalSupply = z
  .string()
  .refine(
    (value) => /^[1-9]\d{0,17}$/.test(value),
    rule('wholeUnits', 'Must be a whole number greater than 0'),
  );

export const isoDate = z.iso.datetime({
  error: (issue) =>
    issue.input === ''
      ? 'Date is required'
      : 'Must be an ISO date, e.g. 2026-09-01T00:00:00.000Z',
});
