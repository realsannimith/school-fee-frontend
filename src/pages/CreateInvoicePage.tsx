import CustomDropdown from '../components/CustomDropdown';
import type { Student } from '../types/dashboard';

type Option = {
  value: string;
  label: string;
};

type CreateInvoicePageProps = {
  studentsCount: number;
  selectedStudentId: string;
  selectedStudent?: Student;
  canSubmit: boolean;
  submitBlockedReason?: string;
  formTitle?: string;
  formDescription?: string;
  submitLabel?: string;
  studentSelectDisabled?: boolean;
  studentOptions: Option[];
  invoiceAmount: number;
  invoiceDueDate: string;
  currency: (amount: number) => string;
  getAvatar: (name: string) => string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onStudentChange: (studentId: string) => void;
  onInvoiceAmountChange: (value: number) => void;
  onInvoiceDueDateChange: (value: string) => void;
};

function CreateInvoicePage({
  studentsCount,
  selectedStudentId,
  selectedStudent,
  canSubmit,
  submitBlockedReason,
  formTitle = 'Create New Invoice',
  formDescription = 'Select student, set details, and generate invoice.',
  submitLabel = 'Generate Invoice',
  studentSelectDisabled = false,
  studentOptions,
  invoiceAmount,
  invoiceDueDate,
  currency,
  getAvatar,
  onSubmit,
  onStudentChange,
  onInvoiceAmountChange,
  onInvoiceDueDateChange,
}: CreateInvoicePageProps) {
  return (
    <section>
      <article className="dashboard-panel">
        <div className="mb-4">
          <h3 className="text-xl">{formTitle}</h3>
          <p className="mt-2 text-sm text-[var(--muted)]">{formDescription}</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="form-field">
            <span>Student</span>
            <CustomDropdown
              id="invoice-student"
              value={selectedStudentId}
              options={studentOptions}
              disabled={studentsCount === 0 || studentSelectDisabled}
              searchable
              searchPlaceholder="Search by name or student ID"
              onChange={onStudentChange}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-field">
              <span>Amount (USD)</span>
              <input
                type="number"
                min={0}
                value={invoiceAmount}
                onChange={(event) => onInvoiceAmountChange(Number(event.target.value))}
                required
              />
            </label>

            <label className="form-field">
              <span>Due Date</span>
              <input type="date" value={invoiceDueDate} onChange={(event) => onInvoiceDueDateChange(event.target.value)} required />
            </label>
          </div>

          <button
            type="submit"
            disabled={(!studentSelectDisabled && studentsCount === 0) || !canSubmit}
            className="inline-flex w-full items-center justify-center rounded-md bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:hover:brightness-100"
          >
            {submitLabel}
          </button>
          {!canSubmit && selectedStudent && (
            <p className="text-sm text-rose-600">{submitBlockedReason || 'Cannot generate invoice for this student.'}</p>
          )}
        </form>
      </article>

      {selectedStudent && (
        <article className="dashboard-panel mt-5">
          <h3 className="text-xl">Selected Student</h3>
          <div className="mt-4 rounded-xl border border-[var(--stroke)] bg-[var(--primary-soft)]/60 p-4">
            <div className="mt-2 flex items-center gap-3">
              <img
                src={selectedStudent.profileImage}
                alt={`${selectedStudent.name} profile`}
                className="h-11 w-11 rounded-full border border-[var(--stroke)] object-cover"
                onError={(event) => {
                  event.currentTarget.src = getAvatar(selectedStudent.name);
                }}
              />
              <div>
                <p className="font-semibold">{selectedStudent.name}</p>
                <p className="text-xs text-[var(--muted)]">{selectedStudent.id}</p>
              </div>
            </div>
            <p className="mt-2 text-sm text-[var(--muted)]">Balance due: {currency(selectedStudent.balanceDue)}</p>
          </div>
        </article>
      )}
    </section>
  );
}

export default CreateInvoicePage;
