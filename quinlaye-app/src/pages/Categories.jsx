import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { getApiError } from '../api/errors';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

const COLORS = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#f43f5e','#0284c7','#16a34a'];

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nom: '', description: '' });
  const [loading, setLoading] = useState(false);

  const load = () => api.get('/categories').then((r) => setCategories(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) { await api.put(`/categories/${editing.id}`, form); toast.success('Catégorie modifiée.'); }
      else         { await api.post('/categories', form);               toast.success('Catégorie ajoutée.'); }
      setShowModal(false); load();
    } catch (err) { toast.error(getApiError(err)); }
    finally       { setLoading(false); }
  };

  const supprimer = async (c) => {
    toast((t) => (
      <div className="space-y-3">
        <p className="font-semibold text-sm">Supprimer "{c.nom}" ?</p>
        <div className="flex gap-2">
          <button className="btn btn-danger text-xs px-3 py-1.5" onClick={async () => {
            toast.dismiss(t.id);
            try { await api.delete(`/categories/${c.id}`); toast.success('Catégorie supprimée.'); load(); }
            catch (err) { toast.error(getApiError(err)); }
          }}>Supprimer</button>
          <button className="btn btn-ghost text-xs px-3 py-1.5" onClick={() => toast.dismiss(t.id)}>Annuler</button>
        </div>
      </div>
    ), { duration: 8000 });
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button variant="primary" onClick={() => { setEditing(null); setForm({ nom: '', description: '' }); setShowModal(true); }}>
          + Nouvelle catégorie
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="text-center py-20 text-slate-300">
          <div className="text-5xl mb-4">🏷️</div>
          <p className="text-sm font-medium">Aucune catégorie</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((c, i) => {
            const color = COLORS[i % COLORS.length];
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="card p-5 group"
              >
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4 text-white text-xl font-bold"
                  style={{ background: color }}>
                  {c.nom[0]?.toUpperCase()}
                </div>
                <h3 className="font-bold text-slate-800">{c.nom}</h3>
                <p className="text-xs text-slate-400 mt-1">{c.produits_count} produit(s)</p>
                {c.description && <p className="text-xs text-slate-500 mt-2 line-clamp-2">{c.description}</p>}
                <div className="flex gap-3 mt-4 pt-3 border-t border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { setEditing(c); setForm({ nom: c.nom, description: c.description || '' }); setShowModal(true); }}
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >Modifier</button>
                  <button onClick={() => supprimer(c)} className="text-xs font-semibold text-red-400 hover:underline">Supprimer</button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nom *" required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })}
            placeholder="Ex: Ciment, Tuyauterie, Peinture..." />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Description optionnelle..."
              className="input-base resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button type="submit" variant="primary" className="flex-1" loading={loading}>Enregistrer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
