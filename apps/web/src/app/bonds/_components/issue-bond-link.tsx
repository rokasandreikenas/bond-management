import Link from 'next/link';
import { LuArrowDownRight } from 'react-icons/lu';
import { Button } from '@/components/ui/button';

const IssueBondLink = () => {
  return (
    <Button
      asChild
      variant="outline"
      className="h-11 gap-2.5 rounded-full border-[1.5px] border-primary bg-transparent px-4 font-display text-[15px] leading-[18px] font-normal tracking-[0.04em] uppercase hover:bg-accent sm:px-6"
    >
      <Link href="/bonds/new">
        Issue new bond
        <LuArrowDownRight aria-hidden className="size-3.5" />
      </Link>
    </Button>
  );
};

export default IssueBondLink;
