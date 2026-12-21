import { describe, expect, it } from 'vitest';
import type { BondListParams } from '@/types/bond-list';
import { effectiveName, toBondListQuery } from './search-params';

const defaults: BondListParams = {
  page: 1,
  size: 20,
  name: '',
  status: ['live', 'matured'],
  sort: 'issuedAt',
  order: 'desc',
};

describe('toBondListQuery', () => {
  it('omits filters that would not narrow the result', () => {
    expect(toBondListQuery(defaults)).toEqual({
      page: 1,
      size: 20,
      name: undefined,
      status: undefined,
      sort: 'issuedAt',
      order: 'desc',
    });
  });

  it('only sends a name of at least 3 characters, trimmed', () => {
    expect(toBondListQuery({ ...defaults, name: ' ab ' }).name).toBeUndefined();
    expect(toBondListQuery({ ...defaults, name: ' abc ' }).name).toBe('abc');
  });

  it('sends a partial status selection', () => {
    expect(
      toBondListQuery({ ...defaults, status: ['matured'] }).status,
    ).toEqual(['matured']);
    expect(toBondListQuery({ ...defaults, status: [] }).status).toBeUndefined();
  });

  it('clamps the page to 1', () => {
    expect(toBondListQuery({ ...defaults, page: -4 }).page).toBe(1);
  });
});

describe('effectiveName', () => {
  it('trims, and drops names under 3 characters', () => {
    expect(effectiveName('  ab ')).toBe('');
    expect(effectiveName(' abc ')).toBe('abc');
  });
});
