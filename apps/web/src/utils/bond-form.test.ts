import { describe, expect, it } from 'vitest';
import {
  daysBetween,
  EMPTY_BOND_FORM,
  errorPaths,
  fieldLabel,
  toCreateBondInput,
} from './bond-form';

describe('toCreateBondInput', () => {
  it('turns input values into the API shape', () => {
    const input = toCreateBondInput({
      ...EMPTY_BOND_FORM,
      currency: 'EUR',
      issuedAt: '2026-09-01',
      coupons: [{ no: '1', payAt: '2027-02-28', totalPayment: '18750.00' }],
    });
    expect(input.issuedAt).toBe('2026-09-01T00:00:00.000Z');
    expect(input.matureAt).toBe('');
    expect(input.coupons).toEqual([
      { no: 1, payAt: '2027-02-28T00:00:00.000Z', totalPayment: '18750.00' },
    ]);
  });

  it('leaves the schedule out when there are no rows', () => {
    expect(toCreateBondInput(EMPTY_BOND_FORM).coupons).toBeUndefined();
  });
});

describe('fieldLabel', () => {
  it.each([
    ['matureAt', 'Maturity date'],
    ['coupons.2.no', 'Coupon 3, №'],
    ['coupons.3.payAt', 'Coupon 4, payment date'],
    ['coupons', 'Coupons'],
  ])('%s -> %s', (path, label) => {
    expect(fieldLabel(path)).toBe(label);
  });
});

describe('errorPaths', () => {
  const error = (message: string) => ({ type: 'custom', message, ref: {} });

  it('lists every field with an error in form order', () => {
    const coupons = [];
    coupons[3] = { payAt: error('after issue date') };
    coupons[2] = { no: error('sequential') };
    expect(
      errorPaths({
        matureAt: error('after coupons'),
        coupons,
        name: error('required'),
        root: { server: error('down') },
      }),
    ).toEqual(['name', 'matureAt', 'coupons.2.no', 'coupons.3.payAt']);
  });

  it('reports a field array error as the array itself', () => {
    const coupons = Object.assign([], { root: error('at most 1200') });
    expect(errorPaths({ coupons })).toEqual(['coupons']);
  });
});

describe('daysBetween', () => {
  it('counts calendar days, negative before the start', () => {
    expect(daysBetween('2026-09-01', '2027-02-28')).toBe(180);
    expect(daysBetween('2026-09-01', '2026-08-21')).toBe(-11);
    expect(daysBetween('', '2027-02-28')).toBeUndefined();
  });
});
