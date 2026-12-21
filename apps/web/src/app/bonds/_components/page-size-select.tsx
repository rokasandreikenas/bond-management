'use client';

import { useId } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { PageSize } from '@/types/bond-list';
import { PAGE_SIZES } from '@/utils/search-params';

type PageSizeSelectProps = {
  value: number;
  onChange: (size: PageSize) => void;
};

const PageSizeSelect = ({ value, onChange }: PageSizeSelectProps) => {
  const id = useId();

  const handleChange = (next: string) => {
    const size = PAGE_SIZES.find((option) => String(option) === next);
    if (size) onChange(size);
  };

  return (
    <div className="flex items-center gap-2.5">
      <label htmlFor={id}>Rows per page</label>
      <Select value={String(value)} onValueChange={handleChange}>
        <SelectTrigger
          id={id}
          className="h-9 gap-2 rounded-md pr-3 pl-3.5 text-foreground data-[size=default]:h-9"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="min-w-20">
          {PAGE_SIZES.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default PageSizeSelect;
