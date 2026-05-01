import { NavLink } from 'react-router-dom';
import { useAdminAuth } from '../auth/AdminAuthContext';
import type { ReactNode } from 'react';

type Props = {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
};

const navItems = [
  { to: '/pets', icon: 'pets', label: '宠物管理' },
  { to: '/applications', icon: 'assignment_turned_in', label: '申请审核' },
  { to: '/users', icon: 'group', label: '用户管理' },
  { to: '/profile', icon: 'manage_accounts', label: '账号设置' },
];

export default function AdminShell({ title, children, actions }: Props) {
  const { admin, logout } = useAdminAuth();

  return (
    <div className="min-h-screen bg-background text-on-background">
      <aside className="fixed left-0 top-0 h-screen w-64 border-r border-black/5 bg-white flex flex-col py-6 px-4 z-40">
        <div className="mb-8 px-2">
          <h1 className="text-xl font-bold text-orange-600 tracking-tight">生命之弧</h1>
          <p className="text-xs text-slate-500">生命之弧 管理后台</p>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                  isActive ? 'bg-orange-50 text-orange-700 font-semibold border-r-4 border-orange-600' : 'text-slate-500 hover:bg-slate-50'
                }`
              }
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto px-2 space-y-3">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-sm font-bold text-orange-700">
              {admin?.full_name?.[0] || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate">{admin?.full_name || '管理员'}</p>
              <p className="text-xs text-slate-500 truncate">{admin?.email || ''}</p>
            </div>
          </div>
          <button onClick={logout} className="w-full rounded-lg bg-slate-900 text-white py-2.5 font-semibold hover:opacity-90">
            退出登录
          </button>
        </div>
      </aside>

      <header className="ml-64 h-16 px-8 bg-white/80 backdrop-blur-md border-b border-black/5 sticky top-0 z-30 flex items-center justify-between">
        <h2 className="text-xl font-black text-on-surface">{title}</h2>
        <div className="flex items-center gap-3">{actions}</div>
      </header>

      <main className="ml-64 p-8 min-h-[calc(100vh-4rem)]">{children}</main>
    </div>
  );
}
