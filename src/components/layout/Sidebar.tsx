import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, CreditCard,
  AlertCircle, Megaphone, Upload, LogOut
} from 'lucide-react';
import { useAuthStore } from '../../store/auth';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/users', icon: Users, label: 'Kullanıcılar' },
  { to: '/buildings', icon: Building2, label: 'Binalar & Daireler' },
  { to: '/payments', icon: CreditCard, label: 'Ödemeler' },
  { to: '/issues', icon: AlertCircle, label: 'Sorunlar' },
  { to: '/announcements', icon: Megaphone, label: 'Duyurular' },
  { to: '/import', icon: Upload, label: 'Excel Import' },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold text-white">TenantApp</h1>
        <p className="text-slate-400 text-sm mt-1">Yönetici Paneli</p>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="px-3 py-2 mb-2">
          <p className="text-sm font-medium text-white">{user?.name}</p>
          <p className="text-xs text-slate-400">{user?.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors w-full"
        >
          <LogOut size={18} />
          Çıkış Yap
        </button>
      </div>
    </aside>
  );
}
