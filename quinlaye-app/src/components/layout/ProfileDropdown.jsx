import { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { getApiError } from '../../api/errors';
import toast from 'react-hot-toast';

export default function ProfileDropdown({ open, onClose }) {
  const ref = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showPwdForm, setShowPwdForm] = useState(false);
  const [pwdForm, setPwdForm] = useState({ current: '', nouveau: '', confirmation: '' });
  const [pwdError, setPwdError] = useState('');
  const [pwdErrors, setPwdErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setShowPwdForm(false);
      setPwdError('');
      setPwdErrors({});
      setPwdForm({ current: '', nouveau: '', confirmation: '' });
      return;
    }
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate('/login');
    toast.success('Vous êtes déconnecté.', { icon: '👋' });
  };

  const handleChangePwd = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdErrors({});

    // Validation locale avant envoi
    const localErrors = {};
    if (!pwdForm.current) localErrors.current = 'Le mot de passe actuel est requis.';
    if (!pwdForm.nouveau) localErrors.nouveau = 'Le nouveau mot de passe est requis.';
    else if (pwdForm.nouveau.length < 6) localErrors.nouveau = 'Minimum 6 caractères.';
    if (!pwdForm.confirmation) localErrors.confirmation = 'La confirmation est requise.';
    else if (pwdForm.nouveau !== pwdForm.confirmation) localErrors.confirmation = 'Les mots de passe ne correspondent pas.';

    if (Object.keys(localErrors).length > 0) {
      setPwdErrors(localErrors);
      return;
    }

    setLoading(true);
    try {
      await api.post('/change-password', {
        current_password: pwdForm.current,
        password: pwdForm.nouveau,
        password_confirmation: pwdForm.confirmation,
      });
      toast.success('Mot de passe modifié avec succès.', { icon: '🔒' });
      setShowPwdForm(false);
      setPwdForm({ current: '', nouveau: '', confirmation: '' });
      onClose();
    } catch (err) {
      const msg = getApiError(err, 'Impossible de modifier le mot de passe.');
      setPwdError(msg);
    } finally {
      setLoading(false);
    }
  };

  const roleLabel = { admin: 'Administrateur', vendeur: 'Vendeur' };
  const roleColor = { admin: '#8b5cf6', vendeur: '#6366f1' };

  const fields = [
    { label: 'Mot de passe actuel', key: 'current', placeholder: 'Votre mot de passe actuel' },
    { label: 'Nouveau mot de passe', key: 'nouveau', placeholder: 'Min. 6 caractères' },
    { label: 'Confirmer le nouveau', key: 'confirmation', placeholder: 'Répétez le nouveau mot de passe' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.97 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden"
          style={{ boxShadow: '0 16px 48px rgba(0,0,0,.14)', zIndex: 9998 }}
        >
          {/* User card */}
          <div className="px-5 py-4 border-b border-slate-100"
            style={{ background: 'linear-gradient(135deg,#f8fafc,#f1f5f9)' }}>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-black flex-shrink-0"
                style={{ background: `linear-gradient(135deg, ${roleColor[user?.role] || '#6366f1'}, #8b5cf6)` }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-800 truncate">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                  style={{ background: roleColor[user?.role] || '#6366f1' }}>
                  {roleLabel[user?.role] || user?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Menu principal */}
          {!showPwdForm ? (
            <div className="py-2">
              <button
                onClick={() => setShowPwdForm(true)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors text-left"
              >
                <span className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-base flex-shrink-0">🔒</span>
                <div>
                  <p className="font-medium">Changer le mot de passe</p>
                  <p className="text-xs text-slate-400">Modifier votre mot de passe</p>
                </div>
              </button>
              <div className="h-px bg-slate-100 mx-4 my-1" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors text-left"
              >
                <span className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center text-base flex-shrink-0">⏻</span>
                <div>
                  <p className="font-medium">Déconnexion</p>
                  <p className="text-xs text-red-300">Quitter l'application</p>
                </div>
              </button>
            </div>
          ) : (
            /* Formulaire changement mot de passe */
            <div className="p-4">
              <button
                onClick={() => { setShowPwdForm(false); setPwdError(''); setPwdErrors({}); }}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 mb-3 transition-colors"
              >
                ← Retour
              </button>
              <p className="text-sm font-bold text-slate-700 mb-3">🔒 Changer le mot de passe</p>

              {/* Erreur globale API */}
              <AnimatePresence>
                {pwdError && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mb-3 flex items-start gap-2 px-3 py-2.5 rounded-xl border text-xs"
                    style={{ background: '#fef2f2', borderColor: '#fecaca' }}
                  >
                    <span className="text-red-500 flex-shrink-0">⚠</span>
                    <p className="text-red-700 font-medium">{pwdError}</p>
                    <button onClick={() => setPwdError('')} className="ml-auto text-red-300 hover:text-red-500 flex-shrink-0">✕</button>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleChangePwd} className="space-y-3">
                {fields.map(({ label, key, placeholder }) => (
                  <div key={key}>
                    <label className="text-xs font-semibold text-slate-500 block mb-1">{label}</label>
                    <input
                      type="password"
                      value={pwdForm[key]}
                      onChange={(e) => {
                        setPwdForm({ ...pwdForm, [key]: e.target.value });
                        if (pwdErrors[key]) setPwdErrors({ ...pwdErrors, [key]: '' });
                        setPwdError('');
                      }}
                      placeholder={placeholder}
                      className={`input-base text-sm ${pwdErrors[key] ? '!border-red-400 !ring-red-100' : ''}`}
                    />
                    {/* Erreur inline sous le champ */}
                    <AnimatePresence>
                      {pwdErrors[key] && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-xs text-red-500 mt-1 flex items-center gap-1"
                        >
                          <span>↑</span> {pwdErrors[key]}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary w-full text-xs py-2.5 mt-1"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Modification…
                    </span>
                  ) : 'Confirmer le changement'}
                </button>
              </form>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
