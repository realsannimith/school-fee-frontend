import type { ReactNode } from 'react';

type PageHeaderStat = {
  label: string;
  value: string | number;
};

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  stats?: PageHeaderStat[];
  actions?: ReactNode;
};

function PageHeader({ eyebrow, title, stats = [], actions }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header__main">
        {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
        <h1 className="page-header__title">{title}</h1>
      </div>

      {(stats.length > 0 || actions) && (
        <div className="page-header__aside">
          {stats.length > 0 && (
            <div className="page-header__stats" role="list" aria-label="Page stats">
              {stats.map((stat) => (
                <div key={stat.label} role="listitem" className="page-header__stat-card">
                  <p className="page-header__stat-label">{stat.label}</p>
                  <p className="page-header__stat-value">{stat.value}</p>
                </div>
              ))}
            </div>
          )}
          {actions && <div className="page-header__actions">{actions}</div>}
        </div>
      )}
    </header>
  );
}

export type { PageHeaderStat };
export default PageHeader;
