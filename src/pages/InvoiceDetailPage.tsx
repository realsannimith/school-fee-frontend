import { Send } from 'lucide-react';
import type { GeneratedInvoice, InvoiceNotifyResult, Student } from '../types/dashboard';

type InvoiceDetailPageProps = {
  invoice: GeneratedInvoice;
  student?: Student;
  currency: (amount: number) => string;
  getAvatar: (name: string) => string;
  isNotifyingParents: boolean;
  notifyResult: InvoiceNotifyResult | null;
  onNotifyParents: (invoiceNo: string) => void;
};

function InvoiceDetailPage({
  invoice,
  student,
  currency,
  getAvatar,
  isNotifyingParents,
  notifyResult,
  onNotifyParents,
}: InvoiceDetailPageProps) {
  return (
    <section className="space-y-5">
      <article className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Invoice Number</p>
            <h3 className="mt-1 text-2xl font-semibold">{invoice.invoiceNo}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">Status: {invoice.status}</p>
          </div>

          <div className="grid gap-2 text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Created</p>
            <p className="font-medium">{invoice.createdAt}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Due Date</p>
            <p className="font-medium">{invoice.dueDate}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            disabled={isNotifyingParents}
            onClick={() => onNotifyParents(invoice.invoiceNo)}
            aria-label={isNotifyingParents ? `Sending ${invoice.invoiceNo} to parents` : `Send ${invoice.invoiceNo} to parents`}
            title={isNotifyingParents ? 'Sending...' : 'Send to Parents'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--primary)] text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
          {notifyResult && (
            <p className="text-sm text-[var(--muted)]">
              Sent {notifyResult.sentChats}/{notifyResult.attemptedChats} chats
              {notifyResult.failedChats > 0 ? ` (${notifyResult.failedChats} failed)` : ''}
            </p>
          )}
        </div>
      </article>

      <article className="dashboard-panel">
        <h3 className="text-xl">Invoice Summary</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Billed Student</p>
            <p className="mt-2 text-lg font-semibold">{invoice.studentName}</p>
            <p className="text-sm text-[var(--muted)]">{invoice.studentId}</p>
          </div>
          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Amount</p>
            <p className="mt-2 text-2xl font-semibold">{currency(invoice.amount)}</p>
          </div>
        </div>
      </article>

      {student && (
        <article className="dashboard-panel">
          <h3 className="text-xl">Student Snapshot</h3>
          <div className="mt-4 flex items-start gap-4 rounded-xl border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <img
              src={student.profileImage}
              alt={`${student.name} profile`}
              className="h-14 w-14 rounded-2xl border border-[var(--stroke)] object-cover"
              onError={(event) => {
                event.currentTarget.src = getAvatar(student.name);
              }}
            />
            <div>
              <p className="font-semibold">{student.name}</p>
              <p className="text-sm text-[var(--muted)]">
                {student.id} • {student.grade}
              </p>
              <p className="mt-2 text-sm text-[var(--muted)]">Balance due: {currency(student.balanceDue)}</p>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}

export default InvoiceDetailPage;
