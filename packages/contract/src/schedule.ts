import type { InterestInterval } from './enums.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export const INTERVAL_DAYS: Record<InterestInterval, number> = {
  annual: 360,
  semiannual: 180,
  quarterly: 90,
  monthly: 30,
};

export type ScheduledCoupon = { no: number; payAt: string };

export const generateSchedule = ({
  issuedAt,
  matureAt,
  interestInterval,
}: {
  issuedAt: string;
  matureAt: string;
  interestInterval: InterestInterval;
}): ScheduledCoupon[] => {
  const start = Date.parse(issuedAt);
  const end = Date.parse(matureAt);
  if (Number.isNaN(start) || Number.isNaN(end)) return [];

  const step = INTERVAL_DAYS[interestInterval] * DAY_MS;
  const coupons: ScheduledCoupon[] = [];
  for (let payAt = start + step; payAt < end; payAt += step) {
    coupons.push({
      no: coupons.length + 1,
      payAt: new Date(payAt).toISOString(),
    });
  }
  return coupons;
};
