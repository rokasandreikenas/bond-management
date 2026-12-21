import { describe, expect, it } from 'vitest';
import { pageRange } from './page-range';

describe('pageRange', () => {
  it('lists every page when there are few', () => {
    expect(pageRange(1, 1)).toEqual([1]);
    expect(pageRange(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it.each([
    [1, [1, 2, 3, 'gap', 25]],
    [3, [1, 2, 3, 4, 'gap', 25]],
    [4, [1, 2, 3, 4, 5, 'gap', 25]],
    [13, [1, 'gap', 12, 13, 14, 'gap', 25]],
    [22, [1, 'gap', 21, 22, 23, 24, 25]],
    [25, [1, 'gap', 23, 24, 25]],
  ])('page %i of 25', (current, expected) => {
    expect(pageRange(current, 25)).toEqual(expected);
  });
});
