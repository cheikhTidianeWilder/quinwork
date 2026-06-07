import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { getApiError } from '../api/errors';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

function SourceBadge({ motif }) {
  if (!motif) return <span className="text-slate-300">—</span>;

  if (motif.startsWith('Approvisionnement #')) {
    const ref = motif.replace('Approvisionnement ', '');
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
        🚚 {ref}
      </span>
    );
  }
  if (motif.startsWith('Vente #') || motif.startsWith('Annulation vente')) {
    const ref = motif.startsWith('Annulation') ? motif : motif.replace('Vente ', '');
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
        🛒 {ref}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-100">
      ✏️ {motif}
    </span>
  );
}

export default function Stock() {
  const [mouvements, setMouvements] = useState({ data: [] });
  const [produits, setProduits] = useState([]);
  const [showAjust, setShowAjust] = useState(false);
  const [ajustForm, setAjustForm] = useState({ produit_id: '', quantite: '', motif: '' });
  const [filtre, setFiltre] = useState({ produit_id: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = async () => {
    const params = {};
    if (filtre.produit_id) params.produit_id = filtre.produit_id;
    if (filtre.type)       params.type        = filtre.type;
    const r = await api.get('/stock/mouvements', { params });
    setMouvements(r.data);
    setPageLoading(false);
  };

  useEffect(() => { api.get('/produits').then((r) => setProduits(r.data)); }, []);
  useEffect(() => { load(); }, [filtre]);

  const handleAjustement = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await api.post('/stock/ajustement', ajustForm);
      const msg = Number(ajustForm.quantite) > 0
        ? `+${ajustForm.quantite} unités ajoutées au stock`
        : `${ajustForm.quantite} unités retirées du stock`;
      toast.success(msg, { icon: '📦' });
      setShowAjust(false);
      setAjustForm({ produit_id: '', quantite: '', motif: '' });
      load();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const selectedProduit = produits.find((p) => p.id === Number(ajustForm.produit_id));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3 items-end">
        <Select
          label="Filtrer par produit"
          value={filtre.produit_id}
          onChange={(e) => setFiltre({ ...filtre, produit_id: e.target.value })}
          className="min-w-52"
        >
          <option value="">Tous les produits</option>
          {produits.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
        </Select>
        <Select
          label="Type de mouvement"
          value={filtre.type}
          onChange={(e) => setFiltre({ ...filtre, type: e.target.value })}
          className="min-w-44"
        >
          <option value="">Tous les types</option>
          <option value="entree">↑ Entrées</option>
          <option value="sortie">↓ Sorties</option>
          <option value="ajustement">± Ajustements</option>
        </Select>
        <div className="flex-1" />
        <Button variant="amber" onClick={() => setShowAjust(true)}>
          ± Ajustement de stock
        </Button>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Date</th><th>Produit</th><th className="text-center">Type</th>
                <th className="text-right">Qté</th><th className="text-right">Avant</th>
                <th className="text-right">Après</th><th>Source / Origine</th>
              </tr>
            </thead>
            <tbody>
              {pageLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(7)].map((_, j) => <td key={j}><div className="skeleton h-4 rounded" /></td>)}</tr>
                ))
              ) : mouvements.data?.length === 0 ? (
                <tr><td colSpan={7}><EmptyState icon="📋" title="Aucun mouvement" subtitle="Les mouvements de stock apparaîtront ici." /></td></tr>
              ) : mouvements.data?.map((m, i) => (
                <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                  <td className="text-slate-400 text-xs">{m.date}</td>
                  <td className="font-semibold">{m.produit?.nom}</td>
                  <td className="text-center"><StatusBadge status={m.type} /></td>
                  <td className="text-right">
                    <span className={`font-bold tabular-nums ${m.type === 'entree' ? 'text-emerald-600' : m.type === 'sortie' ? 'text-red-500' : 'text-blue-600'}`}>
                      {m.type === 'sortie' ? '−' : '+'}{m.quantite}
                    </span>
                  </td>
                  <td className="text-right text-slate-400 tabular-nums">{m.stock_avant}</td>
                  <td className="text-right font-bold tabular-nums text-slate-700">{m.stock_apres}</td>
                  <td><SourceBadge motif={m.motif} /></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={showAjust} onClose={() => setShowAjust(false)} title="Ajustement de stock" subtitle="Corrigez manuellement le stock d'un produit">
        <form onSubmit={handleAjustement} className="space-y-4">
          <Select
            label="Produit *"
            required
            value={ajustForm.produit_id}
            onChange={(e) => setAjustForm({ ...ajustForm, produit_id: e.target.value })}
          >
            <option value="">-- Sélectionner un produit --</option>
            {produits.map((p) => <option key={p.id} value={p.id}>{p.nom} (stock actuel: {p.stock_actuel})</option>)}
          </Select>

          {selectedProduit && (
            <div className="px-4 py-3 rounded-xl bg-indigo-50 border border-indigo-100 text-sm">
              <span className="text-indigo-600 font-semibold">Stock actuel : {selectedProduit.stock_actuel} {selectedProduit.unite}</span>
              {ajustForm.quantite && (
                <span className="ml-2 text-slate-500">
                  → Après : {Math.max(0, selectedProduit.stock_actuel + Number(ajustForm.quantite))} {selectedProduit.unite}
                </span>
              )}
            </div>
          )}

          <Input
            label="Quantité (* positif pour ajouter, négatif pour retirer)"
            type="number"
            required
            value={ajustForm.quantite}
            onChange={(e) => setAjustForm({ ...ajustForm, quantite: e.target.value })}
            placeholder="Ex: +10 ou -5"
          />
          <Input
            label="Motif *"
            required
            value={ajustForm.motif}
            onChange={(e) => setAjustForm({ ...ajustForm, motif: e.target.value })}
            placeholder="Ex: Inventaire physique, casse, perte..."
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowAjust(false)}>Annuler</Button>
            <Button type="submit" variant="amber" className="flex-1" loading={loading}>Valider l'ajustement</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
