import type { DashboardSummary } from '../types/dashboard';

type OverviewPageProps = {
  summary: DashboardSummary;
  currency: (amount: number) => string;
};

function OverviewPage({ summary, currency }: OverviewPageProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article className="dashboard-card">
        <p className="card-label">Active Students</p>
        <p className="card-value">{summary.totalStudents}</p>
        <p className="card-meta">{summary.paidCount} active students fully paid</p>
      </article>

      <article className="dashboard-card">
        <p className="card-label">Total Invoices</p>
        <p className="card-value">{summary.totalInvoices}</p>
        <p className="card-meta">Created invoice records</p>
      </article>

      <article className="dashboard-card">
        <p className="card-label">Total Invoice Amount</p>
        <p className="card-value">{currency(summary.totalInvoicedAmount)}</p>
        <p className="card-meta">Cumulative invoiced amount</p>
      </article>

      <article className="dashboard-card">
        <p className="card-label">Outstanding Balance</p>
        <p className="card-value">{currency(summary.totalDue)}</p>
        <p className="card-meta">{summary.overdueCount} active students overdue</p>
      </article>
    </section>
  );
}

export default OverviewPage;
