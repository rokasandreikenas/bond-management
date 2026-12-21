import { describe, expect, it } from 'vitest';
import { toFieldErrors } from './errors.js';

describe('toFieldErrors', () => {
  it('joins array paths with dots and prefers the custom rule name', () => {
    expect(
      toFieldErrors([
        {
          message: 'Payment date must be after the issue date',
          path: ['coupons', 3, 'payAt'],
          code: 'custom',
          params: { rule: 'isAfterIssueDate' },
        },
        { message: 'Required', path: [{ key: 'name' }], code: 'invalid_type' },
      ]),
    ).toEqual([
      {
        path: 'coupons.3.payAt',
        rule: 'isAfterIssueDate',
        message: 'Payment date must be after the issue date',
      },
      { path: 'name', rule: 'invalid_type', message: 'Required' },
    ]);
  });
});
