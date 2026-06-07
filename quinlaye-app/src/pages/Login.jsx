import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../api/errors';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Bienvenue ! Connexion réussie.', { icon: '👋' });
      navigate('/');
    } catch (err) {
      const msg = getApiError(err, 'Email ou mot de passe incorrect.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setError('');
    setForm({ ...form, [field]: e.target.value });
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(155deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)' }}>
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #818cf8, transparent)' }} />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }} />
        <div>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-8"
            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
            <span className="text-white text-xl font-black">Q</span>
          </div>
          <h2 className="text-4xl font-black text-white leading-tight">
            Gérez votre<br />quincaillerie<br />
            <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(90deg,#818cf8,#f59e0b)' }}>
              avec précision.
            </span>
          </h2>
          <p className="text-slate-400 mt-5 text-lg leading-relaxed">
            Suivi des stocks, ventes, caisse et fournisseurs en temps réel.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: '📦', label: 'Stock temps réel', desc: 'Alertes automatiques' },
            { icon: '💰', label: 'Caisse digitale', desc: 'Transactions sécurisées' },
            { icon: '📊', label: 'Rapports visuels', desc: 'Graphiques et KPIs' },
            { icon: '🚚', label: 'Traçabilité totale', desc: 'Entrées & sorties' },
          ].map((f) => (
            <div key={f.label} className="rounded-2xl p-4"
              style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.08)' }}>
              <span className="text-2xl">{f.icon}</span>
              <p className="text-white text-sm font-semibold mt-2">{f.label}</p>
              <p className="text-slate-400 text-xs">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden mb-8 text-center">
            <div className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
              <span className="text-white text-2xl font-black">Q</span>
            </div>
          </div>

          <h1 className="text-3xl font-black text-slate-800">Bon retour !</h1>
          <p className="text-slate-400 mt-2 mb-8">Connectez-vous à votre espace de gestion.</p>

          {/* Bannière d'erreur globale */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-5 flex items-start gap-3 px-4 py-3 rounded-xl border"
                style={{ background: '#fef2f2', borderColor: '#fecaca' }}
              >
                <span className="text-red-500 text-base flex-shrink-0 mt-0.5">⚠</span>
                <div>
                  <p className="text-sm font-semibold text-red-700">Connexion impossible</p>
                  <p className="text-xs text-red-500 mt-0.5">{error}</p>
                </div>
                <button
                  onClick={() => setError('')}
                  className="ml-auto text-red-300 hover:text-red-500 transition-colors flex-shrink-0 text-sm"
                >
                  ✕
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Adresse email
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">✉</span>
                <input
                  type="email"
                  required
                  placeholder="admin@quinwork.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  className={`input-base pl-10 ${error ? '!border-red-300' : ''}`}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔒</span>
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange('password')}
                  className={`input-base pl-10 pr-12 ${error ? '!border-red-300' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  {showPwd ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full py-3 text-base mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Connexion en cours...
                </span>
              ) : 'Se connecter →'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-300 mt-8">
            QuinWork — Gestion de Quincaillerie v1.0
          </p>
        </motion.div>
      </div>
    </div>
  );
}
