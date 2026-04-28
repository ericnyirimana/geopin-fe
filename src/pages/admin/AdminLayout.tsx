import { NavLink, Outlet } from 'react-router-dom';
import clsx from 'clsx';
import { Header } from '../../components/layout/Header';

const tabs = [
  { to: '/admin/stats', label: 'Stats' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/organizations', label: 'Organizations' },
  { to: '/admin/audit', label: 'Audit log' },
];

export function AdminLayout() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Admin" />
      <div className="border-b border-slate-200 bg-white px-6">
        <nav className="flex gap-1">
          {tabs.map(t => (
            <NavLink
              key={t.to}
              to={t.to}
              className={({ isActive }) =>
                clsx(
                  'px-3 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors',
                  isActive
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                )
              }
            >
              {t.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}
