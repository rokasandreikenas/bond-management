import { describe, expect, it } from 'vitest';
import type { CreateBondInput } from './bond.js';
import { appendixA, errorsFor, freezeTime } from './test-utils.js';

type Coupons = NonNullable<CreateBondInput['coupons']>;

const withCoupons = (patch: (coupons: Coupons) => Coupons) => {
  const bond = appendixA();
  return { ...bond, coupons: patch(bond.coupons ?? []) };
};

const patchCoupon = (index: number, change: Partial<Coupons[number]>) =>
  withCoupons((coupons) =>
    coupons.map((coupon, i) =>
      i === index ? { ...coupon, ...change } : coupon,
    ),
  );

const onlyCoupon = (payAt: string) =>
  withCoupons(([first]) => [{ ...first!, payAt }]);

describe('coupon collection', () => {
  freezeTime();

  it('rejects a gap in the numbering', () => {
    expect(errorsFor(patchCoupon(2, { no: 4 }))).toEqual([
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

  it('rejects a payment finer than the currency minor unit', () => {
    expect(errorsFor(patchCoupon(3, { totalPayment: '18750.005' }))).toEqual([
      { path: 'coupons.3.totalPayment', rule: 'minorUnit' },
    ]);
  });

  it('rejects payment dates that go backwards', () => {
    expect(
      errorsFor(patchCoupon(4, { payAt: '2027-01-01T00:00:00.000Z' })),
    ).toEqual([{ path: 'coupons.4.payAt', rule: 'couponsPayAtAscending' }]);
  });
});

describe('bond and coupon timeline', () => {
  freezeTime();

  it('rejects a coupon paid on the issue date', () => {
    expect(errorsFor(onlyCoupon('2026-09-01T00:00:00.000Z'))).toEqual([
      { path: 'coupons.0.payAt', rule: 'isAfterIssueDate' },
    ]);
  });

  it('accepts a coupon paid on the maturity date', () => {
    expect(errorsFor(onlyCoupon('2030-09-01T00:00:00.000Z'))).toEqual([]);
  });

  it('rejects a coupon paid after maturity', () => {
    expect(errorsFor(onlyCoupon('2030-09-02T00:00:00.000Z'))).toEqual([
      { path: 'matureAt', rule: 'isAfterCouponDates' },
    ]);
  });

  it('rejects a maturity date in the past', () => {
    const bond = {
      ...appendixA(),
      coupons: undefined,
      issuedAt: '2026-01-01T00:00:00.000Z',
      matureAt: '2026-05-31T00:00:00.000Z',
    };
    expect(errorsFor(bond)).toEqual([{ path: 'matureAt', rule: 'isInFuture' }]);
  });

  it('rejects a maturity date that is not after the issue date', () => {
    const bond = {
      ...appendixA(),
      coupons: undefined,
      matureAt: '2026-09-01T00:00:00.000Z',
    };
    expect(errorsFor(bond)).toEqual([
      { path: 'matureAt', rule: 'isAfterIssueDate' },
    ]);
  });

  it('reports cross-field errors together with soft field errors', () => {
    expect(errorsFor({ ...patchCoupon(2, { no: 9 }), name: '' })).toEqual([
      { path: 'name', rule: 'too_small' },
      { path: 'coupons.2.no', rule: 'couponsNoSequential' },
    ]);
  });
});
