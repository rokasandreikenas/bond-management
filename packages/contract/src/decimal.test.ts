import { describe, expect, it } from 'vitest';
import {
  isDecimal,
  multiplyDecimals,
  percentOf,
  scaleDecimal,
  sumDecimals,
} from './decimal.js';

describe('decimal helpers', () => {
  it('recognises plain decimals only', () => {
    expect(['100', '100.00', '0.5'].every(isDecimal)).toBe(true);
    expect(['', '-1', '1e3', '1,000', '.5'].some(isDecimal)).toBe(false);
  });

  it('multiplies past the float limit without losing digits', () => {
    expect(multiplyDecimals('100.00', '10000', 2)).toBe('1000000.00');
    expect(multiplyDecimals('9007199254740993.01', '3', 2)).toBe(
      '27021597764222979.03',
    );
  });

  it('takes a percentage exactly, keeping at least the minor units', () => {
    expect(percentOf('1000000.00', '3.75', 2)).toBe('37500.00');
    expect(percentOf('100.00', '3.1234', 2)).toBe('3.1234');
  });

  it('sums amounts with different scales', () => {
    expect(sumDecimals(['18750.00', '0.5', '1'], 2)).toBe('18751.50');
    expect(sumDecimals(['1', 'x'], 2)).toBeUndefined();
  });

  it('rounds half up and says when it rounded', () => {
    expect(scaleDecimal('37500.00', 180n, 360n, 2)).toEqual({
      value: '18750.00',
      rounded: false,
    });
    expect(scaleDecimal('100.00', 30n, 360n, 2)).toEqual({
      value: '8.33',
      rounded: true,
    });
    expect(scaleDecimal('0.05', 1n, 2n, 2)).toEqual({
      value: '0.03',
      rounded: true,
    });
  });
});
