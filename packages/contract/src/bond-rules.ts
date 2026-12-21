import type { z } from 'zod';
import type { CreateBond } from './bond.js';
import type { Coupon } from './coupon.js';
import { scaleOf } from './decimal.js';
import { MINOR_UNITS } from './enums.js';

type Fail = (path: (string | number)[], rule: string, message: string) => void;

const checkMinorUnits = (bond: CreateBond, coupons: Coupon[], fail: Fail) => {
  const minorUnits = MINOR_UNITS[bond.currency];
  const message = `${bond.currency} allows at most ${minorUnits} decimal places`;

  if (scaleOf(bond.nominalValue) > minorUnits) {
    fail(['nominalValue'], 'minorUnit', message);
  }
  coupons.forEach((coupon, i) => {
    if (scaleOf(coupon.totalPayment) > minorUnits) {
      fail(['coupons', i, 'totalPayment'], 'minorUnit', message);
    }
  });
};

const checkCouponNumbers = (coupons: Coupon[], fail: Fail) => {
  const isPermutation = coupons
    .map((coupon) => coupon.no)
    .toSorted((a, b) => a - b)
    .every((no, i) => no === i + 1);

  coupons.forEach((coupon, i) => {
    if (coupon.no === i + 1) return;
    if (isPermutation) {
      fail(
        ['coupons', i, 'no'],
        'couponsSorted',
        'Coupons must be sorted by №',
      );
    } else {
      fail(
        ['coupons', i, 'no'],
        'couponsNoSequential',
        'Coupon № must start at 1 and be sequential',
      );
    }
  });
};

const checkTimeline = (bond: CreateBond, coupons: Coupon[], fail: Fail) => {
  const issuedAt = Date.parse(bond.issuedAt);
  const matureAt = Date.parse(bond.matureAt);

  if (matureAt <= Date.now()) {
    fail(['matureAt'], 'isInFuture', 'Maturity date must be in the future');
  }
  if (issuedAt >= matureAt) {
    fail(
      ['matureAt'],
      'isAfterIssueDate',
      'Maturity date must be after the issue date',
    );
  }

  coupons.forEach((coupon, i) => {
    const payAt = Date.parse(coupon.payAt);
    const previous = coupons[i - 1];

    if (payAt <= issuedAt) {
      fail(
        ['coupons', i, 'payAt'],
        'isAfterIssueDate',
        'Payment date must be after the issue date',
      );
    }
    if (previous && payAt <= Date.parse(previous.payAt)) {
      fail(
        ['coupons', i, 'payAt'],
        'couponsPayAtAscending',
        'Payment date must be after the previous coupon',
      );
    }
  });

  if (coupons.some((coupon) => Date.parse(coupon.payAt) > matureAt)) {
    fail(
      ['matureAt'],
      'isAfterCouponDates',
      'Maturity date must be on or after every coupon payment date',
    );
  }
};

export const checkBondRules = (
  bond: CreateBond,
  ctx: z.RefinementCtx<CreateBond>,
) => {
  const fail: Fail = (path, rule, message) =>
    ctx.addIssue({ code: 'custom', path, message, params: { rule } });
  const coupons = bond.coupons ?? [];

  checkMinorUnits(bond, coupons, fail);
  checkCouponNumbers(coupons, fail);
  checkTimeline(bond, coupons, fail);
};
