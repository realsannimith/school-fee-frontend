import { Eye, Pencil, Send, Trash2 } from 'lucide-react';
import ResponsiveDataTable, {
  TABLE_BODY_CELL_CLASS,
  TABLE_BODY_ROW_CLASS,
  TABLE_CLASS,
  TABLE_HEAD_CLASS,
  TABLE_HEADER_CELL_CLASS,
  TABLE_HEADER_ROW_CLASS,
} from '../components/ResponsiveDataTable';
import type { GeneratedInvoice, InvoiceNotifyResult } from '../types/dashboard';

type InvoicesPageProps = {
  invoices: GeneratedInvoice[];
  currency: (amount: number) => string;
  onViewInvoice: (invoice: GeneratedInvoice) => void;
  onEditInvoice: (invoice: GeneratedInvoice) => void;
  onDeleteInvoice: (invoice: GeneratedInvoice) => void;
  onNotifyParents: (invoice: GeneratedInvoice) => void;
  notifyingInvoiceNo: string | null;
  deletingInvoiceNo: string | null;
  notifyResults: Record<string, InvoiceNotifyResult>;
};

function InvoicesPage({
  invoices,
  currency,
  onViewInvoice,
  onEditInvoice,
  onDeleteInvoice,
  onNotifyParents,
  notifyingInvoiceNo,
  deletingInvoiceNo,
  notifyResults,
}: InvoicesPageProps) {
  const fallbackAvatar = 'https://api.dicebear.com/9.x/adventurer/svg?seed=Aneka';
  const statusBadgeClass = 'bg-amber-100 text-amber-700';
  const neutralCardActionClass = 'icon-action icon-action--md';
  const neutralTableActionClass = 'icon-action icon-action--sm';
  const dangerCardActionClass = 'icon-action icon-action--md icon-action--danger disabled:cursor-not-allowed disabled:opacity-70';
  const dangerTableActionClass = 'icon-action icon-action--sm icon-action--danger disabled:cursor-not-allowed disabled:opacity-70';
  const primaryCardActionClass = 'icon-action icon-action--md icon-action--primary disabled:cursor-not-allowed disabled:opacity-70';
  const primaryTableActionClass = 'icon-action icon-action--sm icon-action--primary disabled:cursor-not-allowed disabled:opacity-70';

  return (
    <section className="space-y-5">
      <article className="dashboard-panel">
        <div className="panel-toolbar">
          <div className="panel-toolbar__group">
            <p className="control-label">Invoice Queue</p>
          </div>
          <span className="panel-toolbar__meta">{invoices.length} invoices</span>
        </div>

        <ResponsiveDataTable
          mobileCards={invoices.map((invoice) => (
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
                      {invoice.studentId} • {invoice.invoiceNo}
                    </p>
                  </div>
                </div>
                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass}`}>
                  {invoice.status}
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface-muted)] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Invoice</p>
                  <p className="mt-1 text-sm text-[var(--text)]">Amount: {currency(invoice.amount)}</p>
                  <p className="text-xs text-[var(--muted)]">Created: {invoice.createdAt}</p>
                  <p className="mt-1.5 text-sm text-[var(--text)]">Due: {invoice.dueDate}</p>
                </div>
                <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface-muted)] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Actions</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewInvoice(invoice)}
                      aria-label={`View ${invoice.invoiceNo}`}
                      title={`View ${invoice.invoiceNo}`}
                      className={neutralCardActionClass}
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditInvoice(invoice)}
                      aria-label={`Edit ${invoice.invoiceNo}`}
                      title={`Edit ${invoice.invoiceNo}`}
                      className={neutralCardActionClass}
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteInvoice(invoice)}
                      disabled={deletingInvoiceNo === invoice.invoiceNo}
                      aria-label={`Delete ${invoice.invoiceNo}`}
                      title={`Delete ${invoice.invoiceNo}`}
                      className={dangerCardActionClass}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNotifyParents(invoice)}
                      disabled={notifyingInvoiceNo === invoice.invoiceNo}
                      aria-label={notifyingInvoiceNo === invoice.invoiceNo ? `Sending ${invoice.invoiceNo} to parents` : `Send ${invoice.invoiceNo} to parents`}
                      title={notifyingInvoiceNo === invoice.invoiceNo ? 'Sending...' : 'Send to Parents'}
                      className={primaryCardActionClass}
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  {notifyResults[invoice.invoiceNo] && (
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      Sent {notifyResults[invoice.invoiceNo].sentChats}/{notifyResults[invoice.invoiceNo].attemptedChats}
                    </p>
                  )}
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
                <th className={TABLE_HEADER_CELL_CLASS}>Due Date</th>
                <th className={TABLE_HEADER_CELL_CLASS}>Status</th>
                <th className={TABLE_HEADER_CELL_CLASS}>Created</th>
                <th className={`${TABLE_HEADER_CELL_CLASS} min-w-[220px]`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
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
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold leading-tight text-[var(--text)]">{invoice.studentName}</p>
                        <p className="text-[11px] leading-tight text-[var(--muted)]">{invoice.studentId}</p>
                      </div>
                    </div>
                  </td>
                  <td className={`${TABLE_BODY_CELL_CLASS} text-sm`}>{currency(invoice.amount)}</td>
                  <td className={`${TABLE_BODY_CELL_CLASS} text-sm`}>{invoice.dueDate}</td>
                  <td className={TABLE_BODY_CELL_CLASS}>
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className={`${TABLE_BODY_CELL_CLASS} text-[11px] text-[var(--muted)]`}>{invoice.createdAt}</td>
                  <td className={TABLE_BODY_CELL_CLASS}>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewInvoice(invoice)}
                        aria-label={`View ${invoice.invoiceNo}`}
                        title={`View ${invoice.invoiceNo}`}
                        className={neutralTableActionClass}
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditInvoice(invoice)}
                        aria-label={`Edit ${invoice.invoiceNo}`}
                        title={`Edit ${invoice.invoiceNo}`}
                        className={neutralTableActionClass}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteInvoice(invoice)}
                        disabled={deletingInvoiceNo === invoice.invoiceNo}
                        aria-label={`Delete ${invoice.invoiceNo}`}
                        title={`Delete ${invoice.invoiceNo}`}
                        className={dangerTableActionClass}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNotifyParents(invoice)}
                        disabled={notifyingInvoiceNo === invoice.invoiceNo}
                        aria-label={notifyingInvoiceNo === invoice.invoiceNo ? `Sending ${invoice.invoiceNo} to parents` : `Send ${invoice.invoiceNo} to parents`}
                        title={notifyingInvoiceNo === invoice.invoiceNo ? 'Sending...' : 'Send to Parents'}
                        className={primaryTableActionClass}
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    {notifyResults[invoice.invoiceNo] && (
                      <p className="mt-1 text-[11px] text-[var(--muted)]">
                        Sent {notifyResults[invoice.invoiceNo].sentChats}/{notifyResults[invoice.invoiceNo].attemptedChats}
                      </p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResponsiveDataTable>

        {invoices.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--stroke)] p-5 text-sm text-[var(--muted)]">
            No invoices found. Click Add New Invoice to create one.
          </div>
        )}
      </article>
    </section>
  );
}

export default InvoicesPage;
