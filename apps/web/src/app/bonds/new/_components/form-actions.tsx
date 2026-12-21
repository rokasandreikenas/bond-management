import Link from 'next/link';
import { LuArrowDownRight } from 'react-icons/lu';
import { Button } from '@/components/ui/button';

const FormActions = ({ pending }: { pending: boolean }) => {
  return (
    <div className="sticky bottom-0 z-10 mt-14 border-t bg-card">
      <div className="mx-auto flex w-full max-w-[1152px] items-center justify-end gap-3 px-6 py-5.5">
        <Button asChild variant="ghost" size="pill" className="h-12 px-7">
          <Link href="/bonds">Cancel</Link>
        </Button>
        <Button
          type="submit"
          disabled={pending}
          size="pill"
          className="h-12 px-7"
        >
          {pending ? 'Issuing…' : 'Issue bond'}
          <LuArrowDownRight aria-hidden className="size-3.5" />
        </Button>
      </div>
    </div>
  );
};

export default FormActions;
