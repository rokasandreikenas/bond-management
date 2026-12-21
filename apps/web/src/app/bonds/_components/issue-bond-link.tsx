import Link from 'next/link';
import { LuArrowDownRight } from 'react-icons/lu';
import { Button } from '@/components/ui/button';

const IssueBondLink = () => {
  return (
    <Button
      asChild
      variant="outline"
      size="pill"
      className="border-[1.5px] border-primary bg-transparent px-4 hover:bg-accent sm:px-6"
    >
      <Link href="/bonds/new">
        Issue new bond
        <LuArrowDownRight aria-hidden className="size-3.5" />
      </Link>
    </Button>
  );
};

export default IssueBondLink;
