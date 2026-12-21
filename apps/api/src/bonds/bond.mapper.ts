import type { BondDto, CouponDto } from '@bond/contract';
import type { BondModel } from './bond.model.js';
import type { CouponModel } from './coupon.model.js';

export const toBondDto = (bond: BondModel, now: Date): BondDto => ({
  id: bond.id,
  name: bond.name,
  ticker: bond.ticker,
  countryCode: bond.countryCode,
  currency: bond.currency,
  nominalValue: bond.nominalValue,
  totalSupply: bond.totalSupply,
  interestInterval: bond.interestInterval,
  interestRate: bond.interestRate,
  issuedAt: bond.issuedAt.toISOString(),
  matureAt: bond.matureAt.toISOString(),
  reference: bond.reference,
  status: bond.matureAt > now ? 'live' : 'matured',
  createdAt: bond.createdAt.toISOString(),
});

export const toCouponDto = (coupon: CouponModel): CouponDto => ({
  id: coupon.id,
  no: coupon.no,
  payAt: coupon.payAt.toISOString(),
  totalPayment: coupon.totalPayment,
});
