import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { getApiError } from '../api/errors';
import { getToday } from '../api/dates';
import { Card, StatCard } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { StatusBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

function formatCFA(n) {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' FCFA';
}

function CaisseDetailsRow({ transaction: t }) {
  const src = t.source;
  const isVente = t.source_type?.includes('Vente');
  const isAppro = t.source_type?.includes('Approvisionnement');

  return (
    <tr>
      <td colSpan={5} className="p-0 border-b border-slate-100">
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className={`px-6 py-3 ${isVente ? 'bg-emerald-50/50' : isAppro ? 'bg-indigo-50/50' : 'bg-slate-50'}`}>
            {/* Saisie manuelle */}
            {!src && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Saisie manuelle</span>
                <span className="text-xs text-slate-500">Par : <span className="font-semibold">{t.user?.name || '—'}</span></span>
                <span className="text-xs text-slate-500">Motif complet : <span className="font-semibold text-slate-700">{t.motif}</span></span>
              </div>
            )}

            {/* Vente liée */}
            {isVente && src && (
              <>
                <div className="flex items-center gap-4 mb-2">
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Vente #{src.id}</p>
                  <span className="text-xs text-slate-500">Client : <span className="font-semibold text-slate-700">{src.client?.nom || 'Client comptant'}</span></span>
                  {src.remise > 0 && <span className="text-xs text-slate-500">Remise : <span className="font-semibold text-red-500">−{formatCFA(src.remise)}</span></span>}
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-400 uppercase">
                      <th className="text-left pb-1 font-semibold">Produit vendu</th>
                      <th className="text-center pb-1 font-semibold">Quantité</th>
                      <th className="text-right pb-1 font-semibold">Prix unitaire</th>
                      <th className="text-right pb-1 font-semibold">Sous-total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {src.details?.map((d, i) => (
                      <tr key={i} className="border-t border-emerald-100/60">
                        <td className="py-1.5 font-medium text-slate-700">{d.produit?.nom || '—'}</td>
                        <td className="py-1.5 text-center">
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">
                            {d.quantite} {d.produit?.unite || 'u'}
                          </span>
                        </td>
                        <td className="py-1.5 text-right text-slate-500">{formatCFA(d.prix_unitaire)}</td>
                        <td className="py-1.5 text-right font-bold text-emerald-700">
                          {formatCFA((d.prix_unitaire * d.quantite) - (d.remise || 0))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* Approvisionnement lié */}
            {isAppro && src && (
              <>
                <div className="flex items-center gap-4 mb-2">
                  <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Approvisionnement #{src.id}</p>
                  <span className="text-xs text-slate-500">Fournisseur : <span className="font-semibold text-slate-700">{src.fournisseur?.nom || 'Sans fournisseur'}</span></span>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-400 uppercase">
                      <th className="text-left pb-1 font-semibold">Produit reçu</th>
                      <th className="text-center pb-1 font-semibold">Quantité</th>
                      <th className="text-right pb-1 font-semibold">Prix achat</th>
                      <th className="text-right pb-1 font-semibold">Sous-total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {src.details?.map((d, i) => (
                      <tr key={i} className="border-t border-indigo-100/60">
                        <td className="py-1.5 font-medium text-slate-700">{d.produit?.nom || '—'}</td>
                        <td className="py-1.5 text-center">
                          <span className="inline-flex px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs">
                            {d.quantite} {d.produit?.unite || 'u'}
                          </span>
                        </td>
                        <td className="py-1.5 text-right text-slate-500">{formatCFA(d.prix_achat)}</td>
                        <td className="py-1.5 text-right font-bold text-indigo-700">
                          {formatCFA(d.prix_achat * d.quantite)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </motion.div>
      </td>
    </tr>
  );
}

export default function Caisse() {
  const [data, setData] = useState({ transactions: [], solde: 0 });
  const [soldeJour, setSoldeJour] = useState(null);
  const [form, setForm] = useState({ type: 'entree', montant: '', motif: '', date: getToday() });
  const [loading, setLoading] = useState(false);
  const [filtre, setFiltre] = useState({ date: getToday() });
  const [pageLoading, setPageLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  const load = async () => {
    const [d, s] = await Promise.all([
      api.get('/caisse', { params: filtre }),
      api.get('/caisse/solde-du-jour', { params: { date: filtre.date } }),
    ]);
    setData(d.data);
    setSoldeJour(s.data);
    setPageLoading(false);
  };

  useEffect(() => { load(); }, [filtre]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/caisse', form);
      toast.success(`${form.type === 'entree' ? 'Entrée' : 'Sortie'} de ${formatCFA(form.montant)} enregistrée.`, { icon: form.type === 'entree' ? '💚' : '🔴' });
      setForm({ type: 'entree', montant: '', motif: '', date: getToday() });
      load();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* KPIs du jour */}
      {soldeJour && (
        <div className="grid grid-cols-3 gap-5">
          <StatCard label="Entrées du jour" value={formatCFA(soldeJour.entrees)} icon="↑" gradient="grad-green" />
          <StatCard label="Sorties du jour" value={formatCFA(soldeJour.sorties)} icon="↓" gradient="grad-rose" />
          <StatCard label="Solde du jour" value={formatCFA(soldeJour.solde)} icon="◉" gradient={soldeJour.solde >= 0 ? 'grad-indigo' : 'grad-rose'} />
        </div>
      )}

      <div className="grid grid-cols-3 gap-5">
        {/* Transactions */}
        <div className="col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <Input
              label="Date"
              type="date"
              value={filtre.date}
              onChange={(e) => setFiltre({ date: e.target.value })}
            />
            <div className="flex-1 flex items-end pb-0.5">
              <div className="text-sm text-slate-500">
                Solde total: <span className="font-bold text-slate-800">{formatCFA(data.solde)}</span>
              </div>
            </div>
          </div>

          <Card padding={false}>
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th className="w-8"></th>
                    <th>Date</th><th>Motif / Source</th><th className="text-center">Type</th>
                    <th className="text-right">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  {pageLoading ? (
                    [...Array(4)].map((_, i) => (
                      <tr key={i}>{[...Array(5)].map((_, j) => <td key={j}><div className="skeleton h-4 rounded" /></td>)}</tr>
                    ))
                  ) : data.transactions.length === 0 ? (
                    <tr><td colSpan={5}><EmptyState icon="💰" title="Aucune transaction" subtitle="Aucun mouvement de caisse pour cette date." /></td></tr>
                  ) : data.transactions.map((t, i) => (
                    <>
                      <motion.tr
                        key={t.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
                        className="cursor-pointer hover:bg-slate-50 transition-colors select-none"
                      >
                        <td className="text-center">
                          <motion.span
                            animate={{ rotate: expandedId === t.id ? 90 : 0 }}
                            transition={{ duration: 0.18 }}
                            className="inline-block text-xs font-bold text-slate-300"
                          >
                            ▶
                          </motion.span>
                        </td>
                        <td className="text-slate-400 text-xs">{t.date}</td>
                        <td className="font-medium text-slate-700">{t.motif}</td>
                        <td className="text-center"><StatusBadge status={t.type} /></td>
                        <td className={`text-right font-bold tabular-nums ${t.type === 'entree' ? 'text-emerald-600' : 'text-red-500'}`}>
                          {t.type === 'entree' ? '+' : '-'}{formatCFA(t.montant)}
                        </td>
                      </motion.tr>
                      <AnimatePresence>
                        {expandedId === t.id && <CaisseDetailsRow key={`cd-${t.id}`} transaction={t} />}
                      </AnimatePresence>
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Formulaire */}
        <div>
          <Card>
            <h3 className="text-sm font-bold text-slate-700 mb-4">Ajouter une transaction</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Type</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { v: 'entree', label: '↑ Entrée', color: '#10b981' },
                    { v: 'sortie', label: '↓ Sortie', color: '#f43f5e' },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => setForm({ ...form, type: opt.v })}
                      className="py-2.5 rounded-xl text-sm font-bold border-2 transition-all"
                      style={form.type === opt.v
                        ? { background: opt.color, color: '#fff', borderColor: opt.color }
                        : { background: '#f8fafc', color: '#64748b', borderColor: '#e2e8f0' }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Montant (FCFA) *"
                type="number"
                min="0.01"
                required
                value={form.montant}
                onChange={(e) => setForm({ ...form, montant: e.target.value })}
                placeholder="0"
              />
              <Input
                label="Motif *"
                required
                value={form.motif}
                onChange={(e) => setForm({ ...form, motif: e.target.value })}
                placeholder="Ex: Achat fournitures..."
              />
              <Input
                label="Date *"
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              <Button type="submit" variant={form.type === 'entree' ? 'primary' : 'danger'} className="w-full" loading={loading}>
                Enregistrer
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
