import type { ReactNode } from 'react';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import { TableCell, TableRow } from '@/components/ui/table';

const COLUMN_COUNT = 8;

type TableMessageProps = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  alert?: boolean;
};

const TableMessage = ({
  title,
  description,
  action,
  alert,
}: TableMessageProps) => {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell
        colSpan={COLUMN_COUNT}
        className="px-6 py-14 whitespace-normal"
      >
        <Empty role={alert ? 'alert' : undefined} className="gap-5 p-0">
          <EmptyHeader>
            <EmptyTitle className="text-[15px]">{title}</EmptyTitle>
            {description && (
              <EmptyDescription className="max-w-md">
                {description}
              </EmptyDescription>
            )}
          </EmptyHeader>
          {action && <EmptyContent>{action}</EmptyContent>}
        </Empty>
      </TableCell>
    </TableRow>
  );
};

export default TableMessage;
