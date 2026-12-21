import { describe, expect, it } from 'vitest';
import { createBondSchema } from './bond.js';
import { appendixA, errorsFor, freezeTime } from './test-utils.js';

describe('createBondSchema fields', () => {
  freezeTime();

  it('accepts the Appendix A bond', () => {
    expect(errorsFor(appendixA())).toEqual([]);
  });

  it('accepts a bond without coupons', () => {
    expect(errorsFor({ ...appendixA(), coupons: undefined })).toEqual([]);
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

  it('accepts an interest rate of exactly 100', () => {
    expect(errorsFor({ ...appendixA(), interestRate: '100' })).toEqual([]);
  });

  it('asks for a date when the field is empty', () => {
    const result = createBondSchema.safeParse({ ...appendixA(), issuedAt: '' });
    expect(result.error?.issues[0]?.message).toBe('Date is required');
  });

  it('rejects fields that are not part of the contract', () => {
    expect(errorsFor({ ...appendixA(), status: 'matured' })).toEqual([
      { path: '', rule: 'unrecognized_keys' },
    ]);
  });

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
});
