import { useEffect, useState } from 'react';
import { Check, Eye, FileText, Loader2, Mail, MoreHorizontal, Pencil, Send } from 'lucide-react';
import { createPortal } from 'react-dom';
import CustomDropdown from '../components/CustomDropdown';
import type { Student, StudentLifecycleStatus } from '../types/dashboard';

type StudentsPageProps = {
  students: Student[];
  lifecycleFilter: StudentLifecycleStatus | 'All';
  getAvatar: (name: string) => string;
  linkActionLoadingKey: string | null;
  linkActionCopiedKey: string | null;
  emailActionLoadingKey: string | null;
  emailActionSentKey: string | null;
  onLifecycleFilterChange: (value: StudentLifecycleStatus | 'All') => void;
  onViewStudent: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onSetLifecycle: (student: Student, nextStatus: StudentLifecycleStatus) => void;
  onGenerateInvoice: (student: Student) => void;
  onGenerateAndCopyParentLink: (student: Student) => void;
  onSendPendingInvoiceEmail: (student: Student) => void;
};

function StudentsPage({
  students,
  lifecycleFilter,
  getAvatar,
  linkActionLoadingKey,
  linkActionCopiedKey,
  emailActionLoadingKey,
  emailActionSentKey,
  onLifecycleFilterChange,
  onViewStudent,
  onEditStudent,
  onSetLifecycle,
  onGenerateInvoice,
  onGenerateAndCopyParentLink,
  onSendPendingInvoiceEmail,
}: StudentsPageProps) {
  const [openActionMenuFor, setOpenActionMenuFor] = useState<string | null>(null);
  const [actionMenuMeta, setActionMenuMeta] = useState<{
    compact: boolean;
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const paymentBadgeClass = (status: Student['status']) => {
    if (status === 'Paid') return 'bg-emerald-100 text-emerald-700';
    if (status === 'Pending') return 'bg-amber-100 text-amber-700';
    return 'bg-rose-100 text-rose-700';
  };

  const lifecycleBadgeClass = (status: Student['lifecycleStatus']) => {
    if (status === 'Active') return 'bg-sky-100 text-sky-700';
    if (status === 'Inactive') return 'bg-slate-100 text-slate-700';
    return 'bg-zinc-200 text-zinc-800';
  };

  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-action-menu-trigger]') && !target?.closest('[data-action-menu-popup]')) {
        setOpenActionMenuFor(null);
        setActionMenuMeta(null);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenActionMenuFor(null);
        setActionMenuMeta(null);
      }
    };

    const handleViewportChange = () => {
      setOpenActionMenuFor(null);
      setActionMenuMeta(null);
    };

    document.addEventListener('mousedown', handleDocumentClick);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);
    return () => {
      document.removeEventListener('mousedown', handleDocumentClick);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, []);

  const renderTelegramButtons = (student: Student, compact = false) => {
    const actionKey = student.id;
    const isLoading = linkActionLoadingKey === actionKey;
    const isCopied = linkActionCopiedKey === actionKey;
    const isEmailLoading = emailActionLoadingKey === actionKey;
    const isEmailSent = emailActionSentKey === actionKey;

    return (
      <div className={`flex ${compact ? 'min-w-[132px] gap-1.5' : 'min-w-[170px] gap-2'} flex-col`}>
        <div className={`flex items-center ${compact ? 'gap-1.5' : 'gap-2'}`}>
          <button
            type="button"
            onClick={() => onGenerateAndCopyParentLink(student)}
            disabled={Boolean(linkActionLoadingKey) && !isLoading}
            aria-label={`Generate and copy Telegram bot link for ${student.name}`}
            title={`Generate and copy Telegram bot link for ${student.name}`}
            className={`inline-flex items-center justify-center rounded-md border border-sky-300 bg-sky-50 text-sky-700 transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-60 ${compact ? 'h-8 w-8' : 'h-10 w-10'}`}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : isCopied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onSendPendingInvoiceEmail(student)}
            disabled={Boolean(emailActionLoadingKey) && !isEmailLoading}
            aria-label={`Send pending invoice email for ${student.name}`}
            title={`Send pending invoice email for ${student.name}`}
            className={`inline-flex items-center justify-center rounded-md border border-amber-300 bg-amber-50 text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60 ${compact ? 'h-8 w-8' : 'h-10 w-10'}`}
          >
            {isEmailLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : isEmailSent ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Mail className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <p className={`${compact ? 'min-h-[14px] text-[10px]' : 'min-h-[16px] text-[11px]'} text-[var(--muted)]`}>
          {isLoading
            ? 'Preparing link...'
            : isCopied
              ? 'Parent link copied'
              : isEmailLoading
                ? 'Sending email...'
                : isEmailSent
                  ? 'Invoice email sent'
                  : compact
                    ? ''
                    : 'Parent bot link / email invoice'}
        </p>
      </div>
    );
  };

  const renderActionMenu = (student: Student, compact = false) => {
    const triggerClass = compact ? 'icon-action icon-action--sm' : 'icon-action icon-action--md';

    return (
      <div>
        <button
          type="button"
          aria-label={`Open actions for ${student.name}`}
          aria-expanded={openActionMenuFor === student.id}
          data-action-menu-trigger="true"
          onClick={(event) => {
            const current = openActionMenuFor;
            if (current === student.id) {
              setOpenActionMenuFor(null);
              setActionMenuMeta(null);
              return;
            }

            const rect = event.currentTarget.getBoundingClientRect();
            const menuWidth = compact ? 144 : 176;
            const menuHeight = 236;
            const gap = 6;
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            const left = Math.max(8, Math.min(rect.right - menuWidth, viewportWidth - menuWidth - 8));
            const openUp = rect.bottom + menuHeight + gap > viewportHeight - 8;
            const top = openUp ? Math.max(8, rect.top - menuHeight - gap) : rect.bottom + gap;

            setActionMenuMeta({ compact, top, left, width: menuWidth });
            setOpenActionMenuFor(student.id);
          }}
          className={triggerClass}
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  };

  const activeMenuStudent = openActionMenuFor ? students.find((student) => student.id === openActionMenuFor) : null;
  const isCompactMenu = actionMenuMeta?.compact ?? false;
  const menuItemClass = `flex w-full items-center gap-2 rounded-lg text-left text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-muted)] focus-visible:bg-[var(--surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/30 ${
    isCompactMenu ? 'px-2 py-1.5' : 'px-2.5 py-2'
  }`;
  const closeActionMenu = () => {
    setOpenActionMenuFor(null);
    setActionMenuMeta(null);
  };

  return (
    <section className="space-y-5">
      <article className="dashboard-panel">
        <div className="panel-toolbar">
          <div className="panel-toolbar__group">
            <label className="control-label" htmlFor="lifecycle-filter">
              Lifecycle
            </label>
            <div className="w-full max-w-[220px] min-w-[152px]">
              <CustomDropdown
                id="lifecycle-filter"
                value={lifecycleFilter}
                size="compact"
                searchable={false}
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                  { value: 'Terminated', label: 'Terminated' },
                  { value: 'All', label: 'All' },
                ]}
                onChange={(value) => onLifecycleFilterChange(value as StudentLifecycleStatus | 'All')}
              />
            </div>
          </div>
          <span className="panel-toolbar__meta">{students.length} students</span>
        </div>

        <div className="space-y-3 md:hidden">
          {students.map((student) => (
            <article key={student.id} className="rounded-xl border border-[var(--stroke)] bg-[var(--surface)] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={student.profileImage}
                    alt={`${student.name} profile`}
                    className="h-11 w-11 rounded-full border border-[var(--stroke)] object-cover"
                    onError={(event) => {
                      event.currentTarget.src = getAvatar(student.name);
                    }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text)]">{student.name}</p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      {student.id} • {student.grade}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${paymentBadgeClass(student.status)}`}>
                    {student.status}
                  </span>
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${lifecycleBadgeClass(student.lifecycleStatus)}`}>
                    {student.lifecycleStatus}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface-muted)] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Parents</p>
                  <p className="mt-1 text-sm text-[var(--text)]">
                    Father: <span className="font-medium">{student.fatherName}</span>
                  </p>
                  <p className="text-xs text-[var(--muted)]">{student.fatherPhone}</p>
                  <p className="mt-1.5 text-sm text-[var(--text)]">
                    Mother: <span className="font-medium">{student.motherName}</span>
                  </p>
                  <p className="text-xs text-[var(--muted)]">{student.motherPhone}</p>
                </div>

                <div className="rounded-lg border border-[var(--stroke)] bg-[var(--surface-muted)] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">Parent Actions</p>
                  <div className="mt-2">{renderTelegramButtons(student)}</div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-end">
                {renderActionMenu(student)}
              </div>
            </article>
          ))}
        </div>

        <div className="hidden overflow-hidden rounded-xl border border-[var(--stroke)] bg-[var(--surface)] md:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
            <thead className="bg-[var(--surface-muted)]">
              <tr className="border-b border-[var(--stroke)] text-[11px] uppercase tracking-wide text-[var(--muted)]">
                <th className="px-3 py-2.5">Student</th>
                <th className="px-3 py-2.5">Parents</th>
                <th className="px-3 py-2.5">Parent Actions</th>
                <th className="w-[96px] px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-b border-[var(--stroke)]/70 align-top transition last:border-none hover:bg-[var(--surface-muted)]/50">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={student.profileImage}
                        alt={`${student.name} profile`}
                        className="h-9 w-9 rounded-full border border-[var(--stroke)] object-cover"
                        onError={(event) => {
                          event.currentTarget.src = getAvatar(student.name);
                        }}
                      />
                      <div>
                        <p className="text-sm font-semibold leading-tight text-[var(--text)]">{student.name}</p>
                        <p className="text-[11px] leading-tight text-[var(--muted)]">
                          {student.id} • {student.grade}
                        </p>
                        <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${lifecycleBadgeClass(student.lifecycleStatus)}`}>
                          {student.lifecycleStatus}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="text-xs text-[var(--text)]">
                      Father: <span className="font-medium">{student.fatherName}</span>
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">{student.fatherPhone}</p>
                    <p className="mt-1.5 text-xs text-[var(--text)]">
                      Mother: <span className="font-medium">{student.motherName}</span>
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">{student.motherPhone}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    {renderTelegramButtons(student, true)}
                  </td>
                  <td className="relative w-[96px] px-3 py-2.5 text-right">
                    <div className="flex justify-end">
                      {renderActionMenu(student, true)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        {students.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--stroke)] p-5 text-sm text-[var(--muted)]">
            No students found for the selected lifecycle filter.
          </div>
        )}
      </article>
      {activeMenuStudent && actionMenuMeta &&
        createPortal(
          <div
            data-action-menu-popup="true"
            style={{
              position: 'fixed',
              top: actionMenuMeta.top,
              left: actionMenuMeta.left,
              width: actionMenuMeta.width,
              zIndex: 1200,
            }}
            className="overflow-hidden rounded-xl border border-[var(--stroke)] bg-[var(--surface)] shadow-[0_16px_40px_-18px_rgba(15,23,42,0.45)] ring-1 ring-black/5"
          >
            <div className="p-1.5">
              <button
                type="button"
                onClick={() => {
                  onViewStudent(activeMenuStudent);
                  closeActionMenu();
                }}
                className={menuItemClass}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[var(--surface-muted)] text-[var(--muted)]">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                View
              </button>
              <button
                type="button"
                onClick={() => {
                  onEditStudent(activeMenuStudent);
                  closeActionMenu();
                }}
                className={menuItemClass}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[var(--surface-muted)] text-[var(--muted)]">
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  onGenerateInvoice(activeMenuStudent);
                  closeActionMenu();
                }}
                disabled={activeMenuStudent.lifecycleStatus !== 'Active'}
                className={`${menuItemClass} disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[var(--surface-muted)] text-[var(--muted)]">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                Invoice
              </button>
              <div className="my-1 border-t border-[var(--stroke)]" />
              {activeMenuStudent.lifecycleStatus !== 'Inactive' && (
                <button
                  type="button"
                  onClick={() => {
                    onSetLifecycle(activeMenuStudent, 'Inactive');
                    closeActionMenu();
                  }}
                  className={menuItemClass}
                >
                  Set Inactive
                </button>
              )}
              {activeMenuStudent.lifecycleStatus !== 'Terminated' && (
                <button
                  type="button"
                  onClick={() => {
                    onSetLifecycle(activeMenuStudent, 'Terminated');
                    closeActionMenu();
                  }}
                  className={menuItemClass}
                >
                  Set Terminated
                </button>
              )}
              {activeMenuStudent.lifecycleStatus !== 'Active' && (
                <button
                  type="button"
                  onClick={() => {
                    onSetLifecycle(activeMenuStudent, 'Active');
                    closeActionMenu();
                  }}
                  className={`${menuItemClass} text-sky-700 hover:bg-sky-50`}
                >
                  Reactivate
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}

export default StudentsPage;
