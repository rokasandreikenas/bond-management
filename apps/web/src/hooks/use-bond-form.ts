import { useFormContext } from 'react-hook-form';
import type { BondFormValues } from '@/types/bond-form';

export const useBondForm = () => useFormContext<BondFormValues>();
