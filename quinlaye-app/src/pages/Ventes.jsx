import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { getApiError } from '../api/errors';
import { getToday } from '../api/dates';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

function formatCFA(n) {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' FCFA';
}

const getEmptyForm = () => ({ date: getToday(), client_id: '', mode_paiement: 'especes', remise: 0, notes: '' });

function VenteDetailsRow({ vente }) {
  const modeLabel = { especes: '💵 Espèces', credit: '📋 Crédit', mobile_money: '📱 Mobile Money' };
  return (
    <tr>
      <td colSpan={8} className="p-0 border-b border-slate-100">
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="bg-blue-50/50 px-6 py-3">
            <div className="flex items-center gap-4 mb-2">
              <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Détail de la vente #{vente.id}</p>
              <span className="text-xs text-slate-500">Client : <span className="font-semibold text-slate-700">{vente.client?.nom || 'Client comptant'}</span></span>
              <span className="text-xs text-slate-500">Paiement : <span className="font-semibold text-slate-700">{modeLabel[vente.mode_paiement] || vente.mode_paiement}</span></span>
              {vente.remise > 0 && <span className="text-xs text-slate-500">Remise globale : <span className="font-semibold text-red-500">−{formatCFA(vente.remise)}</span></span>}
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-400 uppercase">
                  <th className="text-left pb-1 font-semibold">Produit</th>
                  <th className="text-center pb-1 font-semibold">Quantité vendue</th>
                  <th className="text-right pb-1 font-semibold">Prix unitaire</th>
                  <th className="text-right pb-1 font-semibold">Remise ligne</th>
                  <th className="text-right pb-1 font-semibold">Sous-total</th>
                </tr>
              </thead>
              <tbody>
                {vente.details?.map((d, i) => (
                  <tr key={i} className="border-t border-blue-100/60">
                    <td className="py-1.5 font-medium text-slate-700">{d.produit?.nom || '—'}</td>
                    <td className="py-1.5 text-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold text-xs">
                        {d.quantite} {d.produit?.unite || 'u'}
                      </span>
                    </td>
                    <td className="py-1.5 text-right text-slate-500">{formatCFA(d.prix_unitaire)}</td>
                    <td className="py-1.5 text-right text-red-400">{d.remise > 0 ? `−${formatCFA(d.remise)}` : '—'}</td>
                    <td className="py-1.5 text-right font-bold text-blue-700">
                      {formatCFA((d.prix_unitaire * d.quantite) - (d.remise || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </td>
    </tr>
  );
}

export default function Ventes() {
  const [ventes, setVentes] = useState([]);
  const [clients, setClients] = useState([]);
  const [produits, setProduits] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(getEmptyForm());
  const [lignes, setLignes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtre, setFiltre] = useState({ date_debut: '', date_fin: '' });
  const [pageLoading, setPageLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  const load = async () => {
    const params = {};
    if (filtre.date_debut) params.date_debut = filtre.date_debut;
    if (filtre.date_fin)   params.date_fin   = filtre.date_fin;
    const r = await api.get('/ventes', { params });
    setVentes(r.data);
    setPageLoading(false);
  };

  useEffect(() => {
    api.get('/clients').then((r) => setClients(r.data));
    api.get('/produits').then((r) => setProduits(r.data.filter((p) => p.actif !== false)));
  }, []);
  useEffect(() => { load(); }, [filtre]);

  const addLigne = () => setLignes([...lignes, { produit_id: '', quantite: 1, prix_unitaire: '', remise: 0 }]);
  const updateLigne = (i, field, val) => {
    const u = [...lignes];
    u[i] = { ...u[i], [field]: val };
    if (field === 'produit_id') {
      const p = produits.find((x) => x.id === Number(val));
      if (p) u[i].prix_unitaire = p.prix_vente;
    }
    setLignes(u);
  };
  const removeLigne = (i) => setLignes(lignes.filter((_, idx) => idx !== i));
  const total = lignes.reduce((s, l) => s + ((Number(l.prix_unitaire) * Number(l.quantite)) - Number(l.remise || 0)), 0) - Number(form.remise || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lignes.length === 0) return toast.error('Ajoutez au moins un produit à la vente.');
    if (lignes.some((l) => !l.produit_id || !l.quantite || !l.prix_unitaire)) return toast.error('Remplissez tous les champs des lignes.');
    setLoading(true);
    try {
      await api.post('/ventes', { ...form, details: lignes });
      toast.success('Vente enregistrée avec succès !', { icon: '🎉', duration: 4000 });
      setShowModal(false); setLignes([]); setForm(getEmptyForm());
      load();
    } catch (err) {
      toast.error(getApiError(err), { duration: 5000 });
    } finally {
      setLoading(false);
    }
  };

  const annuler = async (v) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="font-semibold text-slate-800">Annuler la vente #{v.id} ?</p>
        <p className="text-xs text-slate-500">Le stock des produits sera restauré automatiquement.</p>
        <div className="flex gap-2">
          <button className="btn btn-danger text-xs px-4 py-1.5" onClick={async () => {
            toast.dismiss(t.id);
            try {
              await api.delete(`/ventes/${v.id}`);
              toast.success('Vente annulée et stock restauré.', { icon: '↩️' });
              load();
            } catch (err) { toast.error(getApiError(err)); }
          }}>Confirmer</button>
          <button className="btn btn-ghost text-xs px-4 py-1.5" onClick={() => toast.dismiss(t.id)}>Annuler</button>
        </div>
      </div>
    ), { duration: 10000 });
  };

  const totalVentes = ventes.filter((v) => v.statut === 'payee').reduce((s, v) => s + v.total, 0);

  return (
    <div className="space-y-5">
      {/* Stats rapides */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total affiché', value: formatCFA(totalVentes), color: '#6366f1' },
          { label: 'Payées', value: ventes.filter((v) => v.statut === 'payee').length, color: '#10b981' },
          { label: 'Crédit en cours', value: ventes.filter((v) => v.statut === 'credit').length, color: '#f59e0b' },
        ].map((s) => (
          <Card key={s.label} className="py-3 px-4" hover={false}>
            <p className="text-xs text-slate-400">{s.label}</p>
            <p className="font-bold text-lg mt-0.5" style={{ color: s.color }}>{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Barre d'actions */}
      <div className="flex flex-wrap gap-3 items-end">
        <Input label="Du" type="date" value={filtre.date_debut} onChange={(e) => setFiltre({ ...filtre, date_debut: e.target.value })} />
        <Input label="Au" type="date" value={filtre.date_fin} onChange={(e) => setFiltre({ ...filtre, date_fin: e.target.value })} />
        <div className="flex-1" />
        <Button variant="primary" onClick={() => { setShowModal(true); setLignes([]); setForm(getEmptyForm()); }}>
          + Nouvelle vente
        </Button>
      </div>

      {/* Table */}
      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th className="w-8"></th>
                <th>#</th><th>Date</th><th>Client</th><th>Mode</th>
                <th className="text-center">Statut</th><th className="text-right">Total</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageLoading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i}>{[...Array(8)].map((_, j) => <td key={j}><div className="skeleton h-4 rounded" /></td>)}</tr>
                ))
              ) : ventes.length === 0 ? (
                <tr><td colSpan={8}><EmptyState icon="🛒" title="Aucune vente" subtitle="Enregistrez votre première vente." /></td></tr>
              ) : ventes.map((v, i) => (
                <>
                  <motion.tr
                    key={v.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => setExpandedId(expandedId === v.id ? null : v.id)}
                    className="cursor-pointer hover:bg-blue-50/30 transition-colors select-none"
                  >
                    <td className="text-center">
                      <motion.span
                        animate={{ rotate: expandedId === v.id ? 90 : 0 }}
                        transition={{ duration: 0.18 }}
                        className="inline-block text-xs font-bold text-blue-400"
                      >
                        ▶
                      </motion.span>
                    </td>
                    <td className="text-slate-400 font-mono text-xs">#{v.id}</td>
                    <td className="text-slate-600">{v.date}</td>
                    <td className="font-medium">{v.client?.nom || <span className="text-slate-300">Client comptant</span>}</td>
                    <td><StatusBadge status={v.mode_paiement === 'mobile_money' ? 'mobile_money' : v.mode_paiement === 'credit' ? 'credit_pay' : v.mode_paiement} /></td>
                    <td className="text-center"><StatusBadge status={v.statut} /></td>
                    <td className="text-right font-bold text-slate-800">{formatCFA(v.total)}</td>
                    <td className="text-right" onClick={(e) => e.stopPropagation()}>
                      {v.statut !== 'annulee' && (
                        <button onClick={() => annuler(v)} className="text-xs text-red-400 hover:text-red-600 font-semibold hover:underline">
                          Annuler
                        </button>
                      )}
                    </td>
                  </motion.tr>
                  <AnimatePresence>
                    {expandedId === v.id && <VenteDetailsRow key={`vd-${v.id}`} vente={v} />}
                  </AnimatePresence>
                </>
              ))}
            </tbody>
          </table>
        </div>
        {ventes.length > 0 && (
          <div className="px-4 py-3 border-t border-slate-50 text-xs text-slate-400">
            {ventes.length} vente(s) — Cliquez sur une ligne pour voir les produits vendus
          </div>
        )}
      </Card>

      {/* Modal nouvelle vente */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nouvelle vente" subtitle="Enregistrez les produits vendus" size="xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-3 gap-4">
            <Input label="Date *" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            <Select label="Client" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
              <option value="">Client comptant</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
            </Select>
            <Select label="Mode paiement" value={form.mode_paiement} onChange={(e) => setForm({ ...form, mode_paiement: e.target.value })}>
              <option value="especes">💵 Espèces</option>
              <option value="credit">📋 Crédit</option>
              <option value="mobile_money">📱 Mobile Money</option>
            </Select>
          </div>

          {/* Lignes de produits */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Produits vendus</p>
              <button type="button" onClick={addLigne} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">
                + Ajouter une ligne
              </button>
            </div>

            {lignes.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center">
                <p className="text-slate-400 text-sm">Cliquez "+ Ajouter une ligne" pour commencer</p>
              </div>
            ) : (
              <div className="space-y-2">
                {/* En-têtes colonnes */}
                <div className="grid gap-3 px-2" style={{ gridTemplateColumns: '3fr 80px 130px 120px 110px 32px' }}>
                  {['Produit', 'Qté', 'Prix unitaire', 'Remise ligne', 'Sous-total', ''].map((h) => (
                    <div key={h} className="text-xs font-bold text-slate-400 uppercase">{h}</div>
                  ))}
                </div>
                {lignes.map((l, i) => (
                  <div key={i} className="grid gap-3 items-center bg-slate-50 rounded-xl p-2" style={{ gridTemplateColumns: '3fr 80px 130px 120px 110px 32px' }}>
                    <select value={l.produit_id} onChange={(e) => updateLigne(i, 'produit_id', e.target.value)}
                      className="input-base text-sm py-2">
                      <option value="">-- Sélectionner un produit --</option>
                      {produits.map((p) => <option key={p.id} value={p.id}>{p.nom} (stock: {p.stock_actuel})</option>)}
                    </select>
                    <input type="number" min="1" value={l.quantite} onChange={(e) => updateLigne(i, 'quantite', e.target.value)}
                      className="input-base text-sm py-2 text-center" />
                    <input type="number" min="0" value={l.prix_unitaire} onChange={(e) => updateLigne(i, 'prix_unitaire', e.target.value)}
                      placeholder="0" className="input-base text-sm py-2" />
                    <input type="number" min="0" value={l.remise} onChange={(e) => updateLigne(i, 'remise', e.target.value)}
                      placeholder="0" className="input-base text-sm py-2" />
                    <div className="text-sm font-bold text-indigo-600 text-right pr-1">
                      {l.prix_unitaire && l.quantite ? new Intl.NumberFormat('fr-FR').format((l.prix_unitaire * l.quantite) - (l.remise || 0)) : '—'}
                    </div>
                    <button type="button" onClick={() => removeLigne(i)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors font-bold">
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Total + remise globale */}
          <div className="flex items-end justify-between pt-3 border-t border-slate-100">
            <div className="w-48">
              <Input
                label="Remise globale (FCFA)"
                type="number"
                min="0"
                value={form.remise}
                onChange={(e) => setForm({ ...form, remise: e.target.value })}
                placeholder="0"
              />
              <p className="text-xs text-slate-400 mt-1">Déduite du total final</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Total de la vente</p>
              <p className="text-3xl font-black text-indigo-600">{formatCFA(Math.max(0, total))}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button type="submit" variant="primary" className="flex-1" loading={loading}>Valider la vente</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
