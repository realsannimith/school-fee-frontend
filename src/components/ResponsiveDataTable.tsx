import type { ReactNode } from 'react';

const TABLE_CLASS = 'w-full border-collapse text-left';
const TABLE_HEAD_CLASS = 'bg-[var(--surface-muted)]';
const TABLE_HEADER_ROW_CLASS = 'border-b border-[var(--stroke)] text-[11px] uppercase tracking-wide text-[var(--muted)]';
const TABLE_HEADER_CELL_CLASS = 'px-3 py-2.5';
const TABLE_BODY_ROW_CLASS = 'border-b border-[var(--stroke)]/70 align-top transition last:border-none hover:bg-[var(--surface-muted)]/50';
const TABLE_BODY_CELL_CLASS = 'px-3 py-2.5';

type ResponsiveDataTableProps = {
  mobileCards: ReactNode;
  children: ReactNode;
};

function ResponsiveDataTable({ mobileCards, children }: ResponsiveDataTableProps) {
  return (
    <>
      <div className="space-y-3 md:hidden">{mobileCards}</div>
      <div className="hidden overflow-hidden rounded-xl border border-[var(--stroke)] bg-[var(--surface)] md:block">
        <div className="overflow-x-auto">{children}</div>
      </div>
    </>
  );
}

export {
  TABLE_BODY_CELL_CLASS,
  TABLE_BODY_ROW_CLASS,
  TABLE_CLASS,
  TABLE_HEAD_CLASS,
  TABLE_HEADER_CELL_CLASS,
  TABLE_HEADER_ROW_CLASS,
};
export default ResponsiveDataTable;
