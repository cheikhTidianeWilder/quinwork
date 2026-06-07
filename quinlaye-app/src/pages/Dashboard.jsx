import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart } from 'recharts';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Card, StatCard } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

function formatCFA(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + ' M FCFA';
  if (n >= 1_000)     return (n / 1_000).toFixed(0) + ' k FCFA';
  return new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' FCFA';
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-xl px-4 py-3 shadow-lg text-sm">
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      <p className="font-bold text-indigo-600">{formatCFA(payload[0].value)}</p>
    </div>
  );
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then((r) => setStats(r.data))
      .catch(() => toast.error('Impossible de charger le tableau de bord.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-2xl" style={{ animationDelay: `${i * 80}ms` }} />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-5">
          <div className="skeleton col-span-2 h-64 rounded-2xl" />
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* KPI Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Ventes du jour"
          value={formatCFA(stats.ventes_jour)}
          icon="💵"
          gradient="grad-indigo"
          sub={`${stats.nombre_ventes_jour} transaction(s)`}
        />
        <StatCard
          label="Ventes du mois"
          value={formatCFA(stats.ventes_mois)}
          icon="📈"
          gradient="grad-cyan"
        />
        <StatCard
          label="Solde caisse"
          value={formatCFA(stats.solde_caisse)}
          icon="💰"
          gradient="grad-green"
        />
        <StatCard
          label="Alertes stock"
          value={stats.produits_faible_stock}
          icon="⚠️"
          gradient={stats.produits_faible_stock > 0 ? 'grad-rose' : 'grad-green'}
          sub={stats.produits_faible_stock > 0 ? 'produit(s) à réapprovisionner' : 'Tous les stocks OK'}
        />
      </motion.div>

      {/* Graph + Top produits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-bold text-slate-700">Évolution des ventes</h3>
                <p className="text-xs text-slate-400 mt-0.5">30 derniers jours</p>
              </div>
              <Badge color="indigo">Ce mois</Badge>
            </div>
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={stats.ventes_par_jour} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="gradVentes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="jour" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false}
                  tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2.5} fill="url(#gradVentes)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-bold text-slate-700">Top produits</h3>
                <p className="text-xs text-slate-400 mt-0.5">Ce mois-ci</p>
              </div>
              <span className="text-base">🏆</span>
            </div>

            <div className="space-y-4">
              {stats.top_produits.length === 0 ? (
                <p className="text-slate-300 text-sm text-center py-8">Aucune vente ce mois</p>
              ) : stats.top_produits.map((item, i) => {
                const maxVal = stats.top_produits[0]?.total_vendu || 1;
                const pct = (item.total_vendu / maxVal) * 100;
                return (
                  <div key={item.produit_id}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold text-slate-300 w-4 flex-shrink-0">#{i + 1}</span>
                        <span className="text-slate-700 font-medium truncate">{item.produit?.nom}</span>
                      </div>
                      <span className="text-indigo-600 font-bold text-xs flex-shrink-0 ml-2">{item.total_vendu}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: 'linear-gradient(90deg,#6366f1,#8b5cf6)' }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.3 + i * 0.08, duration: 0.6, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Alertes stock faible */}
      {stats.produits_faible_stock > 0 && (
        <motion.div variants={itemVariants}>
          <div className="rounded-2xl p-4 flex items-center gap-4 border"
            style={{ background: 'linear-gradient(135deg,#fff7ed,#fef2f2)', borderColor: '#fecaca' }}>
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-xl flex-shrink-0">⚠️</div>
            <div className="flex-1">
              <p className="font-semibold text-slate-800 text-sm">
                {stats.produits_faible_stock} produit(s) en stock faible
              </p>
              <p className="text-slate-500 text-xs mt-0.5">
                Certains produits ont atteint leur seuil minimum. Pensez à les réapprovisionner.
              </p>
            </div>
            <a href="/produits?stock_faible=1" className="btn btn-danger text-xs px-4 py-2 flex-shrink-0">
              Voir les alertes
            </a>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
