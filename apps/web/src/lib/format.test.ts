import { describe, expect, it } from 'vitest';
import { formatDate, formatDecimal } from './format';

const nbsp = (value: string) =>
  value.replaceAll(' ', String.fromCharCode(0xa0));

describe('formatDecimal', () => {
  it.each([
    ['0.01', '0.01'],
    ['100.00', '100.00'],
    ['1000.00', nbsp('1 000.00')],
    ['10000', nbsp('10 000')],
    ['1234567.5', nbsp('1 234 567.5')],
  ])('%s -> %s', (input, expected) => {
    expect(formatDecimal(input)).toBe(expected);
  });

  it('keeps digits a float would lose', () => {
    expect(formatDecimal('90071992547409931.99')).toBe(
      nbsp('90 071 992 547 409 931.99'),
    );
  });
});

describe('formatDate', () => {
  it('uses the UTC calendar date', () => {
    expect(formatDate('2025-11-14T00:00:00.000Z')).toBe('2025-11-14');
    expect(formatDate('2025-11-14T23:30:00.000-02:00')).toBe('2025-11-15');
  });
});
