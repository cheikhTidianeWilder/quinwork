import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const navGroups = [
  {
    label: 'Principal',
    items: [
      { to: '/', label: 'Tableau de bord', icon: '⊞', end: true },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { to: '/ventes',  label: 'Ventes',  icon: '◈' },
      { to: '/caisse',  label: 'Caisse',  icon: '◉' },
      { to: '/clients', label: 'Clients', icon: '◎' },
    ],
  },
  {
    label: 'Inventaire',
    items: [
      { to: '/produits',           label: 'Produits',           icon: '▣' },
      { to: '/stock',              label: 'Stock',              icon: '▦' },
      { to: '/approvisionnements', label: 'Approvisionnements', icon: '▷' },
      { to: '/fournisseurs',       label: 'Fournisseurs',       icon: '◆' },
      { to: '/categories',         label: 'Catégories',         icon: '◉' },
    ],
  },
];

function NavItem({ to, label, icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
    >
      {({ isActive }) => (
        <>
          <span className={`text-base w-6 h-6 flex items-center justify-center flex-shrink-0 ${isActive ? 'text-indigo-300' : 'text-slate-500'}`}>
            {icon}
          </span>
          <span className="truncate">{label}</span>
          {isActive && (
            <motion.span
              layoutId="sidebar-indicator"
              className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0"
            />
          )}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="px-5 pt-6 pb-5 flex items-center gap-3 border-b border-white/8">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
          <span className="text-white text-base font-bold">Q</span>
        </div>
        <div>
          <p className="text-white font-bold text-base leading-tight">QuinWork</p>
          <p className="text-white/40 text-xs">Gestion Quincaillerie</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-white/30 text-xs font-bold uppercase tracking-widest px-2 mb-2">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavItem key={item.to} {...item} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User profile */}
      <div className="p-3 border-t border-white/8">
        <div className="rounded-xl bg-white/5 p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-bold text-sm"
            style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)' }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-white/40 text-xs capitalize">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            title="Déconnexion"
            className="w-8 h-8 flex items-center justify-center rounded-lg text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-all flex-shrink-0"
          >
            ⏻
          </button>
        </div>
      </div>
    </aside>
  );
}
