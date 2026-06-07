import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import NotificationsDropdown from './NotificationsDropdown';
import ProfileDropdown from './ProfileDropdown';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../hooks/useNotifications';

const pageTitles = {
  '/': 'Tableau de bord',
  '/produits': 'Produits',
  '/ventes': 'Ventes',
  '/approvisionnements': 'Approvisionnements',
  '/stock': 'Mouvements de stock',
  '/caisse': 'Caisse',
  '/clients': 'Clients',
  '/fournisseurs': 'Fournisseurs',
  '/categories': 'Catégories',
};

export default function Layout() {
  const { user } = useAuth();
  const location = useLocation();
  const { alertesStock, creditsClients, total, loading } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  if (!user) return <Navigate to="/login" replace />;

  const title = pageTitles[location.pathname] || 'QuinWork';
  const now = new Date();
  const dateStr = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="main-layout">

        {/* Header */}
        <header className="page-header">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-slate-800 truncate">{title}</h1>
            <p className="text-xs text-slate-400 capitalize">{dateStr}</p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">

            {/* Cloche — Notifications */}
            <div className="relative">
              <button
                onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm transition-all relative ${
                  notifOpen ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100'
                }`}
                title="Notifications"
              >
                🔔
                {/* Badge compteur */}
                {total > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center leading-none"
                    style={{ fontSize: '10px' }}
                  >
                    {total > 9 ? '9+' : total}
                  </motion.span>
                )}
              </button>

              <NotificationsDropdown
                open={notifOpen}
                onClose={() => setNotifOpen(false)}
                alertesStock={alertesStock}
                creditsClients={creditsClients}
                loading={loading}
              />
            </div>

            {/* Avatar — Profil */}
            <div className="relative">
              <button
                onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold transition-all ${
                  profileOpen ? 'ring-2 ring-indigo-400 ring-offset-1' : 'hover:ring-2 hover:ring-slate-300 hover:ring-offset-1'
                }`}
                style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
                title={`Profil — ${user?.name}`}
              >
                {user?.name?.[0]?.toUpperCase()}
              </button>

              <ProfileDropdown
                open={profileOpen}
                onClose={() => setProfileOpen(false)}
              />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

      </div>
    </div>
  );
}
