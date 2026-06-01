import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/products', label: 'Products' },
  { to: '/warehouses', label: 'Warehouses' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/reports', label: 'Reports' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#070a12]">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-[#0a0e1a] border-r border-[#141d2e] flex flex-col">
        {/* Brand */}
        <div className="px-6 py-6 border-b border-[#141d2e]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/30">
              <span className="text-white font-bold font-display">S</span>
            </div>
            <div>
              <div className="font-display font-bold text-white text-base leading-tight">StockHub</div>
              <div className="text-[10px] text-slate-500 leading-tight">Ltd — Kigali, RW</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-5 space-y-1">
          <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 mb-3">Navigation</p>
          {navItems.map(({ to, label, end }) => (
            <NavLink
              key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-[#141d2e]'
                }`
              }
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="px-4 py-5 border-t border-[#141d2e]">
          <div className="bg-[#0f1828] rounded-xl p-3 mb-3">
            <div className="text-xs font-semibold text-white truncate">{user?.fullname}</div>
            <div className="text-[10px] text-slate-500 truncate">{user?.email}</div>
            <span className="inline-block mt-1.5 text-[9px] font-bold uppercase tracking-widest bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">
              {user?.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 px-3 py-2.5 rounded-xl transition-all font-medium text-left"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
