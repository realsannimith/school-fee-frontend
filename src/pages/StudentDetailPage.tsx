import { Eye } from 'lucide-react';
import type { GeneratedInvoice, SharedParentLink, Student } from '../types/dashboard';

type StudentDetailPageProps = {
  student: Student;
  invoices: GeneratedInvoice[];
  sharedParentLink?: SharedParentLink;
  isParentLinkLoading: boolean;
  currency: (amount: number) => string;
  getAvatar: (name: string) => string;
  onCreateInvoice: (student: Student) => void;
  onViewInvoice: (invoice: GeneratedInvoice) => void;
  onGenerateParentLink: () => void;
  onCopyParentLink: () => void;
};

function StudentDetailPage({
  student,
  invoices,
  sharedParentLink,
  isParentLinkLoading,
  currency,
  getAvatar,
  onCreateInvoice,
  onViewInvoice,
  onGenerateParentLink,
  onCopyParentLink,
}: StudentDetailPageProps) {
  const isInvoiceDisabled = student.lifecycleStatus !== 'Active';
  const lifecycleBadgeClass =
    student.lifecycleStatus === 'Active'
      ? 'bg-sky-100 text-sky-700'
      : student.lifecycleStatus === 'Inactive'
        ? 'bg-slate-100 text-slate-700'
        : 'bg-zinc-200 text-zinc-800';

  const maskChatId = (chatId?: string | null) => {
    if (!chatId) return 'Not linked yet';
    if (chatId.length <= 4) return chatId;
    return `***${chatId.slice(-4)}`;
  };

  const displayValue = (value?: string) => {
    const normalized = value?.trim();
    return normalized && normalized.length > 0 ? normalized : 'Not provided';
  };

  return (
    <section className="space-y-5">
      <article className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={student.profileImage}
              alt={`${student.name} profile`}
              className="h-16 w-16 rounded-2xl border border-[var(--stroke)] object-cover"
              onError={(event) => {
                event.currentTarget.src = getAvatar(student.name);
              }}
            />
            <div>
              <h3 className="text-xl font-semibold">{student.name}</h3>
              <p className="text-sm text-[var(--muted)]">
                {student.id} • {student.grade}
              </p>
              <p className="mt-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${lifecycleBadgeClass}`}>{student.lifecycleStatus}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCreateInvoice(student)}
            disabled={isInvoiceDisabled}
            title={isInvoiceDisabled ? `Cannot create invoice while ${student.lifecycleStatus.toLowerCase()}` : 'Create Invoice'}
            className="rounded-md bg-[var(--primary)] px-3 py-2 text-sm font-semibold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:hover:brightness-100"
          >
            Create Invoice
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Term Fee</p>
            <p className="mt-2 text-xl font-semibold">{currency(student.termFee)}</p>
          </div>
          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Paid Amount</p>
            <p className="mt-2 text-xl font-semibold">{currency(student.paidAmount)}</p>
          </div>
          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Balance Due</p>
            <p className="mt-2 text-xl font-semibold">{currency(student.balanceDue)}</p>
          </div>
        </div>
      </article>

      <article className="dashboard-panel">
        <h3 className="text-xl">Parent Information</h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Father</p>
            <p className="mt-2 text-sm font-semibold text-[var(--text)]">{displayValue(student.fatherName)}</p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Email</p>
            <p className="mt-1 break-all text-sm text-[var(--text)]">{displayValue(student.fatherEmail)}</p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Phone</p>
            <p className="mt-1 text-sm text-[var(--text)]">{displayValue(student.fatherPhone)}</p>
          </div>

          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4">
            <p className="card-label">Mother</p>
            <p className="mt-2 text-sm font-semibold text-[var(--text)]">{displayValue(student.motherName)}</p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Email</p>
            <p className="mt-1 break-all text-sm text-[var(--text)]">{displayValue(student.motherEmail)}</p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Phone</p>
            <p className="mt-1 text-sm text-[var(--text)]">{displayValue(student.motherPhone)}</p>
          </div>

          <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface)] p-4 lg:col-span-2">
            <p className="card-label">Telegram Access (Shared Link)</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              One link for this student can be used by any parent account.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={onGenerateParentLink}
                className="rounded-md bg-[var(--primary)] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:brightness-105"
              >
                {isParentLinkLoading ? 'Loading...' : 'Generate/Refresh Telegram Link'}
              </button>
              <button
                type="button"
                onClick={onCopyParentLink}
                disabled={!sharedParentLink?.telegramDeepLink}
                className="rounded-md border border-[var(--stroke)] px-2.5 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                Copy Link
              </button>
            </div>
            <p className="mt-2 text-xs">
              <span
                className={`rounded-full px-2 py-0.5 ${
                  sharedParentLink?.isLinked ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {sharedParentLink?.isLinked ? 'Linked' : 'Not linked'}
              </span>
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Linked chats: {sharedParentLink?.linkedCount ?? 0}
            </p>
            <div className="mt-2 space-y-1 text-xs text-[var(--muted)]">
              {(sharedParentLink?.linkedChats ?? []).length === 0 ? (
                <p>Chat: Not linked yet</p>
              ) : (
                (sharedParentLink?.linkedChats ?? []).slice(0, 3).map((chat) => (
                  <p key={chat.linkedChatId}>
                    Chat: {maskChatId(chat.linkedChatId)}
                    {chat.telegramUsername ? ` (@${chat.telegramUsername})` : ''}
                  </p>
                ))
              )}
            </div>
          </div>
        </div>
      </article>

      <article className="dashboard-panel">
        <h3 className="text-xl">Related Invoices</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-[var(--stroke)] text-[11px] uppercase tracking-wide text-[var(--muted)]">
                <th className="pb-3">Invoice No.</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Created</th>
                <th className="pb-3">Due Date</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.invoiceNo} className="border-b border-[var(--stroke)]/70 last:border-none">
                  <td className="py-4 text-sm font-semibold">{invoice.invoiceNo}</td>
                  <td className="py-4 text-sm">{currency(invoice.amount)}</td>
                  <td className="py-4 text-[11px] text-[var(--muted)]">{invoice.createdAt}</td>
                  <td className="py-4 text-sm">{invoice.dueDate}</td>
                  <td className="py-4">
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">{invoice.status}</span>
                  </td>
                  <td className="py-4">
                    <button
                      type="button"
                      onClick={() => onViewInvoice(invoice)}
                      aria-label={`View ${invoice.invoiceNo}`}
                      title={`View ${invoice.invoiceNo}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--stroke)] bg-[var(--surface)] text-[var(--text)] transition hover:bg-[var(--surface-muted)]"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {invoices.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--stroke)] p-5 text-sm text-[var(--muted)]">
            No invoices found for this student yet.
          </div>
        )}
      </article>
    </section>
  );
}

export default StudentDetailPage;
