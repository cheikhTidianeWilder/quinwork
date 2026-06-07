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
import { EmptyState } from '../components/ui/EmptyState';

function formatCFA(n) {
  return new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';
}

const getEmptyForm = () => ({ fournisseur_id: '', date: getToday(), notes: '' });

function DetailsRow({ details }) {
  return (
    <tr>
      <td colSpan={6} className="p-0 border-b border-slate-100">
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="bg-indigo-50/60 px-6 py-3">
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">
              Détail des produits approvisionnés
            </p>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-400 uppercase">
                  <th className="text-left pb-1 font-semibold">Produit</th>
                  <th className="text-center pb-1 font-semibold">Quantité reçue</th>
                  <th className="text-right pb-1 font-semibold">Prix unitaire</th>
                  <th className="text-right pb-1 font-semibold">Sous-total</th>
                </tr>
              </thead>
              <tbody>
                {details.map((d, i) => (
                  <tr key={i} className="border-t border-indigo-100/60">
                    <td className="py-1.5 font-medium text-slate-700">{d.produit?.nom || '—'}</td>
                    <td className="py-1.5 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs">
                        +{d.quantite} {d.produit?.unite || 'u'}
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
          </div>
        </motion.div>
      </td>
    </tr>
  );
}

export default function Approvisionnements() {
  const [appros, setAppros] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [produits, setProduits] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(getEmptyForm());
  const [lignes, setLignes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  const load = async () => {
    const r = await api.get('/approvisionnements');
    setAppros(r.data);
    setPageLoading(false);
  };

  useEffect(() => {
    load();
    api.get('/fournisseurs').then((r) => setFournisseurs(r.data));
    api.get('/produits').then((r) => setProduits(r.data));
  }, []);

  const toggleExpand = (id) => setExpandedId(expandedId === id ? null : id);

  const addLigne = () => setLignes([...lignes, { produit_id: '', quantite: 1, prix_achat: '' }]);
  const updateLigne = (i, f, v) => {
    const u = [...lignes]; u[i] = { ...u[i], [f]: v };
    if (f === 'produit_id') {
      const p = produits.find((x) => x.id === Number(v));
      if (p) u[i].prix_achat = p.prix_achat;
    }
    setLignes(u);
  };
  const removeLigne = (i) => setLignes(lignes.filter((_, idx) => idx !== i));
  const total = lignes.reduce((s, l) => s + (Number(l.prix_achat) * Number(l.quantite) || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lignes.length === 0) return toast.error('Ajoutez au moins un produit à l\'approvisionnement.');
    setLoading(true);
    try {
      await api.post('/approvisionnements', { ...form, details: lignes });
      toast.success('Approvisionnement enregistré ! Le stock a été mis à jour.', { icon: '🚚', duration: 4000 });
      setShowModal(false); setLignes([]); setForm(getEmptyForm());
      load();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button variant="primary" onClick={() => { setShowModal(true); setLignes([]); setForm(getEmptyForm()); }}>
          + Nouvel approvisionnement
        </Button>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th className="w-8"></th>
                <th>#</th>
                <th>Date</th>
                <th>Fournisseur</th>
                <th className="text-center">Articles</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {pageLoading ? (
                [...Array(4)].map((_, i) => <tr key={i}>{[...Array(6)].map((_, j) => <td key={j}><div className="skeleton h-4 rounded" /></td>)}</tr>)
              ) : appros.length === 0 ? (
                <tr><td colSpan={6}><EmptyState icon="🚚" title="Aucun approvisionnement" subtitle="Enregistrez votre premier approvisionnement." /></td></tr>
              ) : appros.map((a, i) => (
                <>
                  <motion.tr
                    key={a.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => toggleExpand(a.id)}
                    className="cursor-pointer hover:bg-indigo-50/40 transition-colors select-none"
                  >
                    <td className="text-center">
                      <motion.span
                        animate={{ rotate: expandedId === a.id ? 90 : 0 }}
                        transition={{ duration: 0.18 }}
                        className="inline-block text-xs font-bold text-indigo-400"
                      >
                        ▶
                      </motion.span>
                    </td>
                    <td className="text-slate-400 font-mono text-xs">#{a.id}</td>
                    <td className="text-slate-600">{a.date}</td>
                    <td className="font-semibold">{a.fournisseur?.nom || <span className="text-slate-300 font-normal">Sans fournisseur</span>}</td>
                    <td className="text-center">
                      <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                        {a.details?.length || 0} produit(s)
                      </span>
                    </td>
                    <td className="text-right font-bold">{formatCFA(a.total)}</td>
                  </motion.tr>
                  <AnimatePresence>
                    {expandedId === a.id && <DetailsRow key={`detail-${a.id}`} details={a.details || []} />}
                  </AnimatePresence>
                </>
              ))}
            </tbody>
          </table>
        </div>
        {appros.length > 0 && (
          <div className="px-4 py-3 border-t border-slate-50 text-xs text-slate-400">
            {appros.length} approvisionnement(s) — Cliquez sur une ligne pour voir les produits détaillés
          </div>
        )}
      </Card>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nouvel approvisionnement" subtitle="Enregistrez les produits reçus" size="lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Select label="Fournisseur" value={form.fournisseur_id} onChange={(e) => setForm({ ...form, fournisseur_id: e.target.value })}>
              <option value="">Sans fournisseur</option>
              {fournisseurs.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
            </Select>
            <Input label="Date *" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Produits reçus</p>
              <button type="button" onClick={addLigne} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">+ Ajouter</button>
            </div>
            {lignes.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center">
                <p className="text-slate-400 text-sm">Cliquez "+ Ajouter" pour commencer</p>
              </div>
            ) : (
              <div className="space-y-2">
                {lignes.map((l, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center bg-slate-50 rounded-xl p-2">
                    <select value={l.produit_id} onChange={(e) => updateLigne(i, 'produit_id', e.target.value)}
                      className="input-base col-span-5 text-xs py-2">
                      <option value="">-- Produit --</option>
                      {produits.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
                    </select>
                    <input type="number" min="1" value={l.quantite} onChange={(e) => updateLigne(i, 'quantite', e.target.value)}
                      placeholder="Qté" className="input-base col-span-2 text-xs py-2 text-center" />
                    <input type="number" min="0" value={l.prix_achat} onChange={(e) => updateLigne(i, 'prix_achat', e.target.value)}
                      placeholder="Prix achat" className="input-base col-span-3 text-xs py-2" />
                    <div className="col-span-1 text-xs font-bold text-indigo-600 text-right">
                      {l.prix_achat && l.quantite ? new Intl.NumberFormat('fr-FR').format(l.prix_achat * l.quantite) : '—'}
                    </div>
                    <button type="button" onClick={() => removeLigne(i)}
                      className="col-span-1 w-7 h-7 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 mx-auto text-sm font-bold">✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end pt-2 border-t border-slate-100">
            <div className="text-right">
              <p className="text-xs text-slate-400">Total approvisionnement</p>
              <p className="text-2xl font-black text-indigo-600">{formatCFA(total)}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button type="submit" variant="primary" className="flex-1" loading={loading}>Enregistrer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
