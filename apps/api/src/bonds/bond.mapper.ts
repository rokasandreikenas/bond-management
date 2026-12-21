import type { BondDto, CouponDto } from '@bond/contract';
import type { BondModel } from './bond.model.js';
import type { CouponModel } from './coupon.model.js';

// NUMERIC(7, 4) comes back padded: '3.7500' -> '3.75', '5.0000' -> '5'.
const trimZeros = (value: string) =>
  value.includes('.') ? value.replace(/\.?0+$/, '') : value;

export const toBondDto = (bond: BondModel, now: Date): BondDto => ({
  id: bond.id,
  name: bond.name,
  ticker: bond.ticker,
  countryCode: bond.countryCode,
  currency: bond.currency,
  nominalValue: bond.nominalValue,
  totalSupply: bond.totalSupply,
  interestInterval: bond.interestInterval,
  interestRate: trimZeros(bond.interestRate),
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
