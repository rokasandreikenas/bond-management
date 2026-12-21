export type PageItem = number | 'gap';

// First, last and three around the current page; a gap never hides just one page.
export const pageRange = (current: number, last: number): PageItem[] => {
  if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);

  const start = Math.min(Math.max(current - 1, 2), last - 2);
  const end = Math.max(Math.min(current + 1, last - 1), 3);
  const items: PageItem[] = [1];

  if (start === 3) items.push(2);
  else if (start > 3) items.push('gap');
  for (let page = start; page <= end; page++) items.push(page);
  if (end === last - 2) items.push(last - 1);
  else if (end < last - 2) items.push('gap');
  items.push(last);

  return items;
};
