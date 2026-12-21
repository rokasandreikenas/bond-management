import { z } from 'zod';
import {
  BOND_STATUSES,
  type BondStatus,
  type Currency,
  type InterestInterval,
} from './enums.js';

export const BOND_SORT_FIELDS = ['nominalValue', 'issuedAt'] as const;
export type BondSortField = (typeof BOND_SORT_FIELDS)[number];

export const SORT_ORDERS = ['asc', 'desc'] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];

export const MAX_PAGE_SIZE = 100;
export const NAME_FILTER_MIN_LENGTH = 3;

const commaSeparated = (value: unknown) =>
  typeof value === 'string' ? value.split(',').filter(Boolean) : value;

export const bondListQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  size: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
  name: z
    .string()
    .trim()
    .min(NAME_FILTER_MIN_LENGTH, {
      error: `At least ${NAME_FILTER_MIN_LENGTH} characters`,
    })
    .optional(),
  status: z
    .preprocess(commaSeparated, z.array(z.enum(BOND_STATUSES)))
    .optional(),
  sort: z.enum(BOND_SORT_FIELDS).default('issuedAt'),
  order: z.enum(SORT_ORDERS).default('desc'),
});

export type BondListQueryInput = z.input<typeof bondListQuerySchema>;
export type BondListQuery = z.output<typeof bondListQuerySchema>;

export type BondDto = {
  id: string;
  name: string;
  ticker: string | null;
  countryCode: string;
  currency: Currency;
  nominalValue: string;
  totalSupply: string;
  interestInterval: InterestInterval;
  interestRate: string;
  issuedAt: string;
  matureAt: string;
  reference: string;
  status: BondStatus;
  createdAt: string;
};

export type CouponDto = {
  id: string;
  no: number;
  payAt: string;
  totalPayment: string;
};

export type BondWithCouponsDto = BondDto & { coupons: CouponDto[] };

export type BondListResponse = {
  items: BondDto[];
  total: number;
  page: number;
  size: number;
};
