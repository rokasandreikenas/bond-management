import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const;

export const ArrowDownRightIcon = (props: IconProps) => (
  <svg width="12" height="12" viewBox="0 0 12 12" {...base} {...props}>
    <path d="M2 2L10 10M10 10V3.5M10 10H3.5" strokeWidth="1.4" />
  </svg>
);

export const SearchIcon = (props: IconProps) => (
  <svg width="16" height="16" viewBox="0 0 16 16" {...base} {...props}>
    <circle cx="7" cy="7" r="5.25" strokeWidth="1.5" />
    <path d="M11 11L14.5 14.5" strokeWidth="1.5" />
  </svg>
);

export const CheckIcon = (props: IconProps) => (
  <svg width="12" height="12" viewBox="0 0 12 12" {...base} {...props}>
    <path d="M2.5 6.2L5 8.5L9.5 3.5" strokeWidth="1.6" />
  </svg>
);

export const SortArrowIcon = ({
  direction,
  ...props
}: IconProps & { direction: 'asc' | 'desc' }) => (
  <svg width="10" height="12" viewBox="0 0 10 12" {...base} {...props}>
    <path
      d={
        direction === 'desc'
          ? 'M5 1.5V10.5M5 10.5L1.5 7M5 10.5L8.5 7'
          : 'M5 10.5V1.5M5 1.5L1.5 5M5 1.5L8.5 5'
      }
      strokeWidth="1.6"
    />
  </svg>
);

export const SortableIcon = (props: IconProps) => (
  <svg width="10" height="12" viewBox="0 0 10 12" {...base} {...props}>
    <path d="M2 4.5L5 1.5L8 4.5M2 7.5L5 10.5L8 7.5" strokeWidth="1.4" />
  </svg>
);

export const ChevronDownIcon = (props: IconProps) => (
  <svg width="10" height="10" viewBox="0 0 10 10" {...base} {...props}>
    <path d="M2 3.5L5 6.5L8 3.5" strokeWidth="1.4" />
  </svg>
);

export const ChevronLeftIcon = (props: IconProps) => (
  <svg width="12" height="12" viewBox="0 0 12 12" {...base} {...props}>
    <path d="M7.5 2.5L4 6L7.5 9.5" strokeWidth="1.5" />
  </svg>
);

export const ChevronRightIcon = (props: IconProps) => (
  <svg width="12" height="12" viewBox="0 0 12 12" {...base} {...props}>
    <path d="M4.5 2.5L8 6L4.5 9.5" strokeWidth="1.5" />
  </svg>
);
