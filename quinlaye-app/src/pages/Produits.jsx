import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

function formatCFA(n) {
  return new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';
}

const emptyForm = {
  nom: '', reference: '', categorie_id: '', prix_achat: '',
  prix_vente: '', stock_actuel: 0, stock_minimum: 5, unite: 'unité', code_barre: '',
};

export default function Produits() {
  const [produits, setProduits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [alerteOnly, setAlerteOnly] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = async () => {
    const params = {};
    if (search) params.search = search;
    if (alerteOnly) params.stock_faible = true;
    const r = await api.get('/produits', { params });
    setProduits(r.data);
    setPageLoading(false);
  };

  useEffect(() => { api.get('/categories').then((r) => setCategories(r.data)); }, []);
  useEffect(() => { load(); }, [search, alerteOnly]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ nom: p.nom, reference: p.reference || '', categorie_id: p.categorie_id || '', prix_achat: p.prix_achat, prix_vente: p.prix_vente, stock_actuel: p.stock_actuel, stock_minimum: p.stock_minimum, unite: p.unite, code_barre: p.code_barre || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/produits/${editing.id}`, form);
        toast.success('Produit modifié avec succès', { icon: '✅' });
      } else {
        await api.post('/produits', form);
        toast.success('Produit ajouté avec succès', { icon: '✅' });
      }
      setShowModal(false);
      load();
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors ? Object.values(errors)[0][0] : (err.response?.data?.message || 'Erreur inattendue');
      toast.error(msg, { duration: 5000 });
    } finally {
      setLoading(false);
    }
  };

  const alerteCount = produits.filter((p) => p.stock_actuel <= p.stock_minimum).length;

  return (
    <div className="space-y-5">
      {/* Actions bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 relative min-w-60">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, référence ou code barre..."
            className="input-base pr-10 w-full"
          />
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">🔍</span>
        </div>

        <button
          onClick={() => setAlerteOnly(!alerteOnly)}
          className={`btn ${alerteOnly ? 'btn-danger' : 'btn-ghost'} gap-2`}
        >
          ⚠️ Stock faible {alerteCount > 0 && <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${alerteOnly ? 'bg-white/20' : 'bg-red-100 text-red-600'}`}>{alerteCount}</span>}
        </button>

        <Button onClick={openAdd} variant="primary">
          + Nouveau produit
        </Button>
      </div>

      {/* Table */}
      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Catégorie</th>
                <th className="text-right">Prix achat</th>
                <th className="text-right">Prix vente</th>
                <th className="text-right">Stock</th>
                <th className="text-center">Statut</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((_, j) => (
                      <td key={j}><div className="skeleton h-4 rounded" style={{ animationDelay: `${i * 60}ms` }} /></td>
                    ))}
                  </tr>
                ))
              ) : produits.length === 0 ? (
                <tr><td colSpan={7}><EmptyState icon="📦" title="Aucun produit" subtitle="Ajoutez votre premier produit pour commencer." /></td></tr>
              ) : produits.map((p, i) => (
                <motion.tr
                  key={p.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <td>
                    <div className="font-semibold text-slate-800">{p.nom}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{p.reference || p.code_barre || '—'}</div>
                  </td>
                  <td>
                    {p.categorie ? <Badge color="blue">{p.categorie.nom}</Badge> : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="text-right text-slate-500">{formatCFA(p.prix_achat)}</td>
                  <td className="text-right font-bold text-slate-800">{formatCFA(p.prix_vente)}</td>
                  <td className="text-right">
                    <span className={`font-bold tabular-nums ${p.stock_actuel <= p.stock_minimum ? 'text-red-500' : 'text-emerald-600'}`}>
                      {p.stock_actuel}
                    </span>
                    <span className="text-slate-400 text-xs ml-1">{p.unite}</span>
                  </td>
                  <td className="text-center">
                    {p.stock_actuel <= p.stock_minimum
                      ? <Badge color="red" dot>Stock faible</Badge>
                      : <Badge color="green" dot>En stock</Badge>}
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => openEdit(p)}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline transition-colors"
                    >
                      Modifier
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {produits.length > 0 && (
          <div className="px-4 py-3 border-t border-slate-50 text-xs text-slate-400">
            {produits.length} produit(s)
          </div>
        )}
      </Card>

      {/* Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Modifier le produit' : 'Nouveau produit'}
        subtitle={editing ? `Modification de "${editing.nom}"` : 'Remplissez les informations du produit'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nom du produit *"
            required
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            placeholder="Ex: Clou 3 pouces, Tuyau PVC..."
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Référence"
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              placeholder="Ref-001"
            />
            <Select
              label="Catégorie"
              value={form.categorie_id}
              onChange={(e) => setForm({ ...form, categorie_id: e.target.value })}
            >
              <option value="">-- Aucune --</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Prix d'achat (FCFA) *"
              type="number"
              min="0"
              required
              value={form.prix_achat}
              onChange={(e) => setForm({ ...form, prix_achat: e.target.value })}
              placeholder="0"
            />
            <Input
              label="Prix de vente (FCFA) *"
              type="number"
              min="0"
              required
              value={form.prix_vente}
              onChange={(e) => setForm({ ...form, prix_vente: e.target.value })}
              placeholder="0"
            />
          </div>

          {form.prix_achat && form.prix_vente && Number(form.prix_vente) > Number(form.prix_achat) && (
            <div className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-100 text-xs text-emerald-700 font-medium">
              📈 Marge : {formatCFA(Number(form.prix_vente) - Number(form.prix_achat))} ({(((Number(form.prix_vente) - Number(form.prix_achat)) / Number(form.prix_achat)) * 100).toFixed(1)}%)
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            {!editing && (
              <Input
                label="Stock initial"
                type="number"
                min="0"
                value={form.stock_actuel}
                onChange={(e) => setForm({ ...form, stock_actuel: e.target.value })}
              />
            )}
            <Input
              label="Stock mini (alerte)"
              type="number"
              min="0"
              value={form.stock_minimum}
              onChange={(e) => setForm({ ...form, stock_minimum: e.target.value })}
            />
            <Input
              label="Unité"
              value={form.unite}
              onChange={(e) => setForm({ ...form, unite: e.target.value })}
              placeholder="unité, kg, m..."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowModal(false)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" className="flex-1" loading={loading}>
              {editing ? 'Sauvegarder' : 'Ajouter le produit'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
