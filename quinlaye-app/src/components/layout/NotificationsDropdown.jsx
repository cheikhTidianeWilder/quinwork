import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

function formatCFA(n) {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' FCFA';
}

export default function NotificationsDropdown({ open, onClose, alertesStock, creditsClients, loading }) {
  const ref = useRef(null);
  const navigate = useNavigate();

  // Fermer si clic dehors
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  const total = alertesStock.length + creditsClients.length;

  const goTo = (path) => { navigate(path); onClose(); };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.97 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden"
          style={{ boxShadow: '0 16px 48px rgba(0,0,0,.14)' }}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-slate-800">Notifications</p>
              {!loading && total > 0 && (
                <p className="text-xs text-slate-400">{total} alerte(s) en attente</p>
              )}
            </div>
            {total > 0 && (
              <span className="w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
                {total > 9 ? '9+' : total}
              </span>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="py-8 text-center text-slate-400 text-sm">Chargement…</div>
            ) : total === 0 ? (
              <div className="py-10 text-center">
                <div className="text-3xl mb-2">✅</div>
                <p className="text-sm font-medium text-slate-500">Tout est en ordre !</p>
                <p className="text-xs text-slate-300 mt-1">Aucune alerte pour le moment.</p>
              </div>
            ) : (
              <>
                {/* Alertes stock */}
                {alertesStock.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-red-50 border-b border-red-100">
                      <p className="text-xs font-bold text-red-600 uppercase tracking-wider flex items-center gap-1.5">
                        ⚠️ Stock faible ({alertesStock.length})
                      </p>
                    </div>
                    {alertesStock.slice(0, 5).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => goTo('/produits')}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-50 text-left"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-700 truncate">{p.nom}</p>
                          <p className="text-xs text-slate-400">
                            Stock : <span className="font-bold text-red-500">{p.stock_actuel}</span>
                            <span className="text-slate-300 mx-1">/</span>
                            min. {p.stock_minimum} {p.unite}
                          </p>
                        </div>
                        <span className="ml-3 px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-bold flex-shrink-0">
                          {p.stock_actuel}
                        </span>
                      </button>
                    ))}
                    {alertesStock.length > 5 && (
                      <button onClick={() => goTo('/produits')} className="w-full py-2 text-xs text-indigo-600 font-semibold hover:bg-indigo-50 transition-colors">
                        + {alertesStock.length - 5} autre(s) →
                      </button>
                    )}
                  </div>
                )}

                {/* Crédits clients */}
                {creditsClients.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-orange-50 border-b border-orange-100">
                      <p className="text-xs font-bold text-orange-600 uppercase tracking-wider flex items-center gap-1.5">
                        💳 Crédits impayés ({creditsClients.length})
                      </p>
                    </div>
                    {creditsClients.slice(0, 4).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => goTo('/clients')}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-50 text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                            {c.nom[0].toUpperCase()}
                          </div>
                          <span className="text-sm font-semibold text-slate-700 truncate">{c.nom}</span>
                        </div>
                        <span className="ml-3 text-xs font-bold text-orange-600 flex-shrink-0">
                          {formatCFA(c.solde_credit)}
                        </span>
                      </button>
                    ))}
                    {creditsClients.length > 4 && (
                      <button onClick={() => goTo('/clients')} className="w-full py-2 text-xs text-indigo-600 font-semibold hover:bg-indigo-50 transition-colors">
                        + {creditsClients.length - 4} autre(s) →
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          {total > 0 && (
            <div className="px-4 py-3 border-t border-slate-100 bg-slate-50">
              <div className="flex gap-2">
                {alertesStock.length > 0 && (
                  <button onClick={() => goTo('/produits')}
                    className="flex-1 text-xs font-semibold py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors">
                    Voir le stock
                  </button>
                )}
                {creditsClients.length > 0 && (
                  <button onClick={() => goTo('/clients')}
                    className="flex-1 text-xs font-semibold py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600 transition-colors">
                    Gérer les crédits
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
