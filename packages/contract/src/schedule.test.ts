import { describe, expect, it } from 'vitest';
import { generateSchedule } from './schedule.js';

describe('generateSchedule', () => {
  it('matches the Appendix A schedule', () => {
    const schedule = generateSchedule({
      issuedAt: '2026-09-01T00:00:00.000Z',
      matureAt: '2030-09-01T00:00:00.000Z',
      interestInterval: 'semiannual',
    });

    expect(schedule).toEqual([
      { no: 1, payAt: '2027-02-28T00:00:00.000Z' },
      { no: 2, payAt: '2027-08-27T00:00:00.000Z' },
      { no: 3, payAt: '2028-02-23T00:00:00.000Z' },
      { no: 4, payAt: '2028-08-21T00:00:00.000Z' },
      { no: 5, payAt: '2029-02-17T00:00:00.000Z' },
      { no: 6, payAt: '2029-08-16T00:00:00.000Z' },
      { no: 7, payAt: '2030-02-12T00:00:00.000Z' },
      { no: 8, payAt: '2030-08-11T00:00:00.000Z' },
    ]);
  });

  it('stops before a payment that would land on the maturity date', () => {
    const schedule = generateSchedule({
      issuedAt: '2026-01-01T00:00:00.000Z',
      matureAt: '2026-03-02T00:00:00.000Z',
      interestInterval: 'monthly',
    });

    expect(schedule.map((coupon) => coupon.payAt)).toEqual([
      '2026-01-31T00:00:00.000Z',
    ]);
  });

  it('keeps the time of day of the issue date', () => {
    const [first] = generateSchedule({
      issuedAt: '2026-01-01T12:30:00.000Z',
      matureAt: '2027-06-01T00:00:00.000Z',
      interestInterval: 'annual',
    });

    expect(first?.payAt).toBe('2026-12-27T12:30:00.000Z');
  });

  it('returns nothing when the dates are missing or out of order', () => {
    expect(
      generateSchedule({
        issuedAt: '',
        matureAt: '2030-01-01T00:00:00.000Z',
        interestInterval: 'annual',
      }),
    ).toEqual([]);
    expect(
      generateSchedule({
        issuedAt: '2030-01-01T00:00:00.000Z',
        matureAt: '2026-01-01T00:00:00.000Z',
        interestInterval: 'annual',
      }),
    ).toEqual([]);
  });
});
