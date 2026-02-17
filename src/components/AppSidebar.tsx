import type { ComponentType } from 'react';
import { BarChart3, FilePlus2, Files, Home, LogOut, Users } from 'lucide-react';

type SidebarTab = 'overview' | 'students' | 'create-student' | 'invoices' | 'reports';

type SidebarItem = {
  id: SidebarTab;
  label: string;
};

type AppSidebarProps = {
  sidebarOpen: boolean;
  activeTab: SidebarTab;
  items: SidebarItem[];
  currentUserLabel?: string;
  onTabChange: (tab: SidebarTab) => void;
  onCloseMobile: () => void;
  onLogoutClick: () => void;
};

function AppSidebar({
  sidebarOpen,
  activeTab,
  items,
  currentUserLabel,
  onTabChange,
  onCloseMobile,
  onLogoutClick,
}: AppSidebarProps) {
  const iconByTab: Record<SidebarTab, ComponentType<{ className?: string }>> = {
    overview: Home,
    students: Users,
    'create-student': FilePlus2,
    invoices: Files,
    reports: BarChart3,
  };

  return (
    <aside
      className={`fixed top-0 left-0 z-30 flex h-full w-[280px] flex-col overflow-y-auto border-r border-[var(--stroke)] bg-[var(--surface)] px-6 py-7 shadow-sm transition-transform duration-300 lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">School Fee Desk</p>
        <h1 className="mt-2 text-xl font-semibold leading-tight">Atlas Campus</h1>
      </div>

      <nav className="space-y-2">
        {items.map((item) => {
          const Icon = iconByTab[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id);
                onCloseMobile();
              }}
              className={`flex w-full items-center gap-3 rounded-md px-4 py-2.5 text-left text-sm font-medium transition ${
                activeTab === item.id ? 'bg-[var(--primary)] text-white' : 'text-[var(--text)] hover:bg-[var(--primary-soft)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto rounded-lg border border-[var(--stroke)] bg-[var(--surface-muted)] p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Logged in as</p>
        <p className="mt-2 truncate font-semibold">{currentUserLabel}</p>
        <button
          type="button"
          onClick={onLogoutClick}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--danger)] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-105"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}

export type { SidebarItem, SidebarTab };
export default AppSidebar;
