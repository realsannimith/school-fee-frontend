import { useMemo, useState } from 'react';
import ResponsiveDataTable, {
  TABLE_BODY_CELL_CLASS,
  TABLE_BODY_ROW_CLASS,
  TABLE_CLASS,
  TABLE_HEAD_CLASS,
  TABLE_HEADER_CELL_CLASS,
  TABLE_HEADER_ROW_CLASS,
} from '../components/ResponsiveDataTable';
import type { GeneratedInvoice } from '../types/dashboard';

type ReportFilter = 'today' | 'month' | 'range';

type ReportsPageProps = {
  invoices: GeneratedInvoice[];
  currency: (amount: number) => string;
};

function toLocalDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function ReportsPage({ invoices, currency }: ReportsPageProps) {
  const [filter, setFilter] = useState<ReportFilter>('today');
  const today = useMemo(() => toLocalDateInputValue(new Date()), []);
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);

  const filteredInvoices = useMemo(() => {
    if (filter === 'today') {
      return invoices.filter((invoice) => invoice.createdAt === today);
    }

    if (filter === 'month') {
      const monthPrefix = today.slice(0, 7);
      return invoices.filter((invoice) => invoice.createdAt.startsWith(monthPrefix));
    }

    return invoices.filter((invoice) => invoice.createdAt >= dateFrom && invoice.createdAt <= dateTo);
  }, [dateFrom, dateTo, filter, invoices, today]);

  const summary = useMemo(() => {
    const totalAmount = filteredInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
    const pendingCount = filteredInvoices.filter((invoice) => invoice.status === 'Pending').length;

    return {
      totalInvoices: filteredInvoices.length,
      totalAmount,
      pendingCount,
    };
  }, [filteredInvoices]);
  const statusBadgeClass = 'bg-amber-100 text-amber-700';
  const fallbackAvatar = 'https://api.dicebear.com/9.x/adventurer/svg?seed=Aneka';

  return (
    <section className="space-y-6">
      <article className="dashboard-panel">
        <div className="panel-toolbar">
          <div className="panel-toolbar__group">
            <p className="control-label">Time Filter</p>
            <div className="segmented-filter">
              <button
                type="button"
                onClick={() => setFilter('today')}
                className={`segmented-filter__option ${filter === 'today' ? 'is-active' : ''}`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setFilter('month')}
                className={`segmented-filter__option ${filter === 'month' ? 'is-active' : ''}`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setFilter('range')}
                className={`segmented-filter__option ${filter === 'range' ? 'is-active' : ''}`}
              >
                Date Range
              </button>
            </div>
          </div>
          <span className="panel-toolbar__meta">{filteredInvoices.length} invoices</span>
        </div>

        {filter === 'range' && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:max-w-[520px]">
            <label className="form-field">
              <span>From</span>
              <input className="filter-control" type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
            </label>
            <label className="form-field">
              <span>To</span>
              <input className="filter-control" type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
            </label>
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Invoices</p>
            <p className="mt-2 text-2xl font-semibold">{summary.totalInvoices}</p>
          </div>
          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Total Amount</p>
            <p className="mt-2 text-2xl font-semibold">{currency(summary.totalAmount)}</p>
          </div>
          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Pending</p>
            <p className="mt-2 text-2xl font-semibold">{summary.pendingCount}</p>
          </div>
        </div>
      </article>

      <article className="dashboard-panel">
        <div className="panel-toolbar">
          <div className="panel-toolbar__group">
            <h3 className="text-lg font-semibold leading-tight">Invoice List</h3>
          </div>
        </div>
        <div className="mt-4">
          <ResponsiveDataTable
            mobileCards={filteredInvoices.map((invoice) => (
              <article key={invoice.invoiceNo} className="rounded-xl border border-[var(--stroke)] bg-[var(--surface)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={invoice.studentProfileImage || fallbackAvatar}
                      alt={`${invoice.studentName} profile`}
                      className="h-11 w-11 rounded-full border border-[var(--stroke)] bg-[var(--surface-muted)] object-cover"
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text)]">{invoice.studentName}</p>
                      <p className="truncate text-xs text-[var(--muted)]">
                        {invoice.invoiceNo} • {invoice.createdAt}
                      </p>
                    </div>
                  </div>
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass}`}>
                    {invoice.status}
                  </span>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface-muted)] p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Totals</p>
                    <p className="mt-1 text-sm text-[var(--text)]">Amount: {currency(invoice.amount)}</p>
                    <p className="text-xs text-[var(--muted)]">Due Date: {invoice.dueDate}</p>
                  </div>
                  <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface-muted)] p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Details</p>
                    <p className="mt-1 text-sm text-[var(--text)]">Student ID: {invoice.studentId}</p>
                    <p className="text-xs text-[var(--muted)]">Created: {invoice.createdAt}</p>
                  </div>
                </div>
              </article>
            ))}
          >
            <table className={TABLE_CLASS}>
              <thead className={TABLE_HEAD_CLASS}>
                <tr className={TABLE_HEADER_ROW_CLASS}>
                  <th className={TABLE_HEADER_CELL_CLASS}>Invoice No.</th>
                  <th className={TABLE_HEADER_CELL_CLASS}>Student</th>
                  <th className={TABLE_HEADER_CELL_CLASS}>Amount</th>
                  <th className={TABLE_HEADER_CELL_CLASS}>Created</th>
                  <th className={TABLE_HEADER_CELL_CLASS}>Due Date</th>
                  <th className={TABLE_HEADER_CELL_CLASS}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.invoiceNo} className={TABLE_BODY_ROW_CLASS}>
                    <td className={`${TABLE_BODY_CELL_CLASS} text-sm font-semibold`}>{invoice.invoiceNo}</td>
                    <td className={TABLE_BODY_CELL_CLASS}>
                      <div className="flex items-center gap-2.5">
                        <img
                          src={invoice.studentProfileImage || fallbackAvatar}
                          alt={`${invoice.studentName} profile`}
                          className="h-9 w-9 rounded-full border border-[var(--stroke)] bg-[var(--surface-muted)] object-cover"
                          loading="lazy"
                        />
                        <div>
                          <p className="text-sm font-semibold leading-tight text-[var(--text)]">{invoice.studentName}</p>
                          <p className="text-[11px] leading-tight text-[var(--muted)]">{invoice.studentId}</p>
                        </div>
                      </div>
                    </td>
                    <td className={`${TABLE_BODY_CELL_CLASS} text-sm`}>{currency(invoice.amount)}</td>
                    <td className={`${TABLE_BODY_CELL_CLASS} text-[11px] text-[var(--muted)]`}>{invoice.createdAt}</td>
                    <td className={`${TABLE_BODY_CELL_CLASS} text-sm`}>{invoice.dueDate}</td>
                    <td className={TABLE_BODY_CELL_CLASS}>
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass}`}>
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ResponsiveDataTable>
        </div>

        {filteredInvoices.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--stroke)] p-5 text-sm text-[var(--muted)]">
            No invoices found for the selected time filter.
          </div>
        )}
      </article>
    </section>
  );
}

export default ReportsPage;
