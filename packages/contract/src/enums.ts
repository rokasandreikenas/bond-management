export const CURRENCIES = ['EUR', 'USD', 'GBP'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const INTEREST_INTERVALS = [
  'annual',
  'semiannual',
  'quarterly',
  'monthly',
] as const;
export type InterestInterval = (typeof INTEREST_INTERVALS)[number];

export const BOND_STATUSES = ['live', 'matured'] as const;
export type BondStatus = (typeof BOND_STATUSES)[number];

export const MINOR_UNITS: Record<Currency, number> = {
  EUR: 2,
  USD: 2,
  GBP: 2,
};
