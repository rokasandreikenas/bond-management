import {
  BOND_SORT_FIELDS,
  BOND_STATUSES,
  NAME_FILTER_MIN_LENGTH,
  SORT_ORDERS,
  type BondListQueryInput,
} from '@bond/contract';
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsNumberLiteral,
  parseAsString,
  parseAsStringLiteral,
  type inferParserType,
} from 'nuqs';

export const PAGE_SIZES = [10, 20, 50] as const;
export type PageSize = (typeof PAGE_SIZES)[number];

export const bondListParsers = {
  page: parseAsInteger.withDefault(1),
  size: parseAsNumberLiteral(PAGE_SIZES).withDefault(20),
  name: parseAsString.withDefault(''),
  status: parseAsArrayOf(parseAsStringLiteral(BOND_STATUSES)).withDefault([
    ...BOND_STATUSES,
  ]),
  sort: parseAsStringLiteral(BOND_SORT_FIELDS).withDefault('issuedAt'),
  order: parseAsStringLiteral(SORT_ORDERS).withDefault('desc'),
};

export type BondListParams = inferParserType<typeof bondListParsers>;

/** Normalises URL state into the API query: hand-edited URLs can't trigger a 422. */
export const toBondListQuery = (params: BondListParams): BondListQueryInput => {
  const name = params.name.trim();
  const status = BOND_STATUSES.filter((s) => params.status.includes(s));
  return {
    page: Math.max(1, params.page),
    size: params.size,
    name: name.length >= NAME_FILTER_MIN_LENGTH ? name : undefined,
    // Every status selected is the same as no filter.
    status:
      status.length > 0 && status.length < BOND_STATUSES.length
        ? status
        : undefined,
    sort: params.sort,
    order: params.order,
  };
};
