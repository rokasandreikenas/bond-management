import { afterAll, beforeAll, vi } from 'vitest';
import { createBondSchema, type CreateBondInput } from './bond.js';
import { toFieldErrors } from './errors.js';
import { generateSchedule } from './schedule.js';

export const freezeTime = (now = '2026-06-01T00:00:00.000Z') => {
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(now));
  });
  afterAll(() => {
    vi.useRealTimers();
  });
};

export const appendixA = (): CreateBondInput => ({
  name: 'Axiology Test Bond 2030',
  ticker: 'AXB2030',
  countryCode: 'LT',
  currency: 'EUR',
  nominalValue: '100.00',
  totalSupply: '10000',
  interestInterval: 'semiannual',
  interestRate: '3.75',
  issuedAt: '2026-09-01T00:00:00.000Z',
  matureAt: '2030-09-01T00:00:00.000Z',
  reference: 'Prospectus No. 12345',
  coupons: generateSchedule({
    issuedAt: '2026-09-01T00:00:00.000Z',
    matureAt: '2030-09-01T00:00:00.000Z',
    interestInterval: 'semiannual',
  }).map((coupon) => ({ ...coupon, totalPayment: '18750.00' })),
});

export const errorsFor = (input: unknown) => {
  const result = createBondSchema.safeParse(input);
  if (result.success) return [];
  return toFieldErrors(result.error.issues).map(({ path, rule }) => ({
    path,
    rule,
  }));
};
