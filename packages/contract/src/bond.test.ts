import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createBondSchema, type CreateBondInput } from './bond.js';
import { toFieldErrors } from './errors.js';
import { generateSchedule } from './schedule.js';

const appendixA = (): CreateBondInput => ({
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

const errorsFor = (input: unknown) => {
  const result = createBondSchema.safeParse(input);
  return result.success
    ? []
    : toFieldErrors(result.error.issues).map(({ path, rule }) => ({
        path,
        rule,
      }));
};

const withCoupons = (
  patch: (coupons: NonNullable<CreateBondInput['coupons']>) => unknown[],
) => {
  const bond = appendixA();
  return { ...bond, coupons: patch(bond.coupons ?? []) };
};

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-06-01T00:00:00.000Z'));
});

afterAll(() => {
  vi.useRealTimers();
});

describe('createBondSchema', () => {
  it('accepts the Appendix A bond', () => {
    expect(errorsFor(appendixA())).toEqual([]);
  });

  it('accepts a bond without coupons', () => {
    const { coupons: _, ...bond } = appendixA();
    expect(errorsFor(bond)).toEqual([]);
  });

  it('trims the name and turns an empty ticker into no ticker', () => {
    const bond = createBondSchema.parse({
      ...appendixA(),
      name: '  Bond  ',
      ticker: '',
    });
    expect(bond.name).toBe('Bond');
    expect(bond.ticker).toBeUndefined();
  });

  it('keeps amounts exactly as typed', () => {
    const bond = createBondSchema.parse({
      ...appendixA(),
      nominalValue: '123456789012345678.99',
    });
    expect(bond.nominalValue).toBe('123456789012345678.99');
  });

  describe('field rules', () => {
    it.each([
      ['name', '   ', 'too_small'],
      ['name', 'x'.repeat(257), 'too_big'],
      ['ticker', 'axb', 'invalid_format'],
      ['ticker', 'A'.repeat(15), 'invalid_format'],
      ['countryCode', 'lt', 'invalid_format'],
      ['countryCode', 'LTU', 'invalid_format'],
      ['currency', 'JPY', 'invalid_value'],
      ['nominalValue', '0.00', 'positive'],
      ['nominalValue', '-1', 'decimal'],
      ['nominalValue', '1e3', 'decimal'],
      ['nominalValue', '1,000.00', 'decimal'],
      ['nominalValue', '007', 'decimal'],
      ['nominalValue', '100.001', 'minorUnit'],
      ['nominalValue', '1'.repeat(19), 'maxDigits'],
      ['totalSupply', '0', 'wholeUnits'],
      ['totalSupply', '1.5', 'wholeUnits'],
      ['interestRate', '0', 'positive'],
      ['interestRate', '100.0001', 'max'],
      ['interestRate', '3.75001', 'maxScale'],
      ['issuedAt', '2026-09-01', 'invalid_format'],
      ['reference', '', 'too_small'],
      ['reference', 'x'.repeat(129), 'too_big'],
    ])('rejects %s = %j (%s)', (field, value, rule) => {
      expect(errorsFor({ ...appendixA(), [field]: value })).toContainEqual({
        path: field,
        rule,
      });
    });

    it('accepts an interest rate of exactly 100', () => {
      expect(errorsFor({ ...appendixA(), interestRate: '100' })).toEqual([]);
    });

    it('rejects fields that are not part of the contract', () => {
      expect(errorsFor({ ...appendixA(), status: 'matured' })).toEqual([
        { path: '', rule: 'unrecognized_keys' },
      ]);
    });
  });

  describe('coupon collection', () => {
    it('rejects a gap in the numbering', () => {
      const bond = withCoupons((coupons) =>
        coupons.map((coupon, i) => (i === 2 ? { ...coupon, no: 4 } : coupon)),
      );
      expect(errorsFor(bond)).toEqual([
        { path: 'coupons.2.no', rule: 'couponsNoSequential' },
      ]);
    });

    it('rejects numbering that does not start at 1', () => {
      const bond = withCoupons((coupons) =>
        coupons.map((coupon) => ({ ...coupon, no: coupon.no + 1 })),
      );
      expect(errorsFor(bond)).toContainEqual({
        path: 'coupons.0.no',
        rule: 'couponsNoSequential',
      });
    });

    it('rejects coupons that are not sorted by number', () => {
      const bond = withCoupons(([first, second, ...rest]) => [
        { ...first!, no: 2 },
        { ...second!, no: 1 },
        ...rest,
      ]);
      expect(errorsFor(bond)).toEqual([
        { path: 'coupons.0.no', rule: 'couponsSorted' },
        { path: 'coupons.1.no', rule: 'couponsSorted' },
      ]);
    });

    it('rejects an empty coupon array', () => {
      expect(errorsFor({ ...appendixA(), coupons: [] })).toEqual([
        { path: 'coupons', rule: 'too_small' },
      ]);
    });

    it('rejects a coupon finer than the currency minor unit', () => {
      const bond = withCoupons((coupons) =>
        coupons.map((coupon, i) =>
          i === 3 ? { ...coupon, totalPayment: '18750.005' } : coupon,
        ),
      );
      expect(errorsFor(bond)).toEqual([
        { path: 'coupons.3.totalPayment', rule: 'minorUnit' },
      ]);
    });

    it('rejects payment dates that go backwards', () => {
      const bond = withCoupons((coupons) =>
        coupons.map((coupon, i) =>
          i === 4 ? { ...coupon, payAt: '2027-01-01T00:00:00.000Z' } : coupon,
        ),
      );
      expect(errorsFor(bond)).toEqual([
        { path: 'coupons.4.payAt', rule: 'couponsPayAtAscending' },
      ]);
    });
  });

  describe('bond and coupon timeline', () => {
    it('rejects a coupon paid on the issue date', () => {
      const bond = withCoupons(([first]) => [
        { ...first!, payAt: '2026-09-01T00:00:00.000Z' },
      ]);
      expect(errorsFor(bond)).toEqual([
        { path: 'coupons.0.payAt', rule: 'isAfterIssueDate' },
      ]);
    });

    it('accepts a coupon paid on the maturity date', () => {
      const bond = withCoupons(([first]) => [
        { ...first!, payAt: '2030-09-01T00:00:00.000Z' },
      ]);
      expect(errorsFor(bond)).toEqual([]);
    });

    it('rejects a coupon paid after maturity', () => {
      const bond = withCoupons(([first]) => [
        { ...first!, payAt: '2030-09-02T00:00:00.000Z' },
      ]);
      expect(errorsFor(bond)).toEqual([
        { path: 'matureAt', rule: 'isAfterCouponDates' },
      ]);
    });

    it('rejects a maturity date in the past', () => {
      const { coupons: _, ...bond } = appendixA();
      expect(
        errorsFor({
          ...bond,
          issuedAt: '2026-01-01T00:00:00.000Z',
          matureAt: '2026-05-31T00:00:00.000Z',
        }),
      ).toEqual([{ path: 'matureAt', rule: 'isInFuture' }]);
    });

    it('rejects a maturity date that is not after the issue date', () => {
      const { coupons: _, ...bond } = appendixA();
      expect(
        errorsFor({ ...bond, matureAt: '2026-09-01T00:00:00.000Z' }),
      ).toEqual([{ path: 'matureAt', rule: 'isAfterIssueDate' }]);
    });
  });

  it('still checks coupons when another field has the wrong type', () => {
    const bond = withCoupons((coupons) =>
      coupons.map((coupon, i) => (i === 2 ? { ...coupon, no: 9 } : coupon)),
    );
    expect(errorsFor({ ...bond, name: 42 })).toEqual([
      { path: 'name', rule: 'invalid_type' },
      { path: 'coupons.2.no', rule: 'couponsNoSequential' },
    ]);
  });
});
