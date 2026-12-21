import { describe, expect, it } from 'vitest';
import { ApiError } from '@/api/client';
import { describeError } from './describe-error';

describe('describeError', () => {
  it('lists field errors', () => {
    const error = new ApiError(422, 'Validation failed', [
      { path: 'name', rule: 'too_small', message: 'At least 3 characters' },
    ]);
    expect(describeError(error)).toBe('name: At least 3 characters');
  });

  it('hides server error messages behind the status', () => {
    expect(describeError(new ApiError(500, 'boom'))).toBe(
      'The server ran into a problem (500).',
    );
  });

  it('explains network failures', () => {
    expect(describeError(new Error('Network Error'))).toMatch(/reached/);
  });
});
