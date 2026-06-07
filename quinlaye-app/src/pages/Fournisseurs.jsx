import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { getApiError } from '../api/errors';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';

const emptyForm = { nom: '', telephone: '', email: '', adresse: '' };

export default function Fournisseurs() {
  const [fournisseurs, setFournisseurs] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = async () => {
    const r = await api.get('/fournisseurs', { params: search ? { search } : {} });
    setFournisseurs(r.data);
    setPageLoading(false);
  };
  useEffect(() => { load(); }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) { await api.put(`/fournisseurs/${editing.id}`, form); toast.success('Fournisseur modifié.', { icon: '✅' }); }
      else         { await api.post('/fournisseurs', form);               toast.success('Fournisseur ajouté.', { icon: '✅' }); }
      setShowModal(false); load();
    } catch (err) { toast.error(getApiError(err)); }
    finally       { setLoading(false); }
  };

  const handleSupprimer = (f) => {
    toast((t) => (
      <div className="space-y-3">
        <div>
          <p className="font-semibold text-slate-800 text-sm">Supprimer ce fournisseur ?</p>
          <p className="text-xs text-slate-500 mt-1">
            <strong>{f.nom}</strong> sera supprimé. Ses approvisionnements resteront dans l'historique.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="btn btn-danger text-xs px-4 py-1.5"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await api.delete(`/fournisseurs/${f.id}`);
                toast.success(`"${f.nom}" supprimé.`, { icon: '🗑️' });
                load();
              } catch (err) {
                toast.error(getApiError(err));
              }
            }}
          >
            Confirmer
          </button>
          <button className="btn btn-ghost text-xs px-4 py-1.5" onClick={() => toast.dismiss(t.id)}>
            Annuler
          </button>
        </div>
      </div>
    ), { duration: 8000 });
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un fournisseur..."
            className="input-base pr-10 w-full"
          />
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">🔍</span>
        </div>
        <Button variant="primary" onClick={() => { setEditing(null); setForm(emptyForm); setShowModal(true); }}>
          + Nouveau fournisseur
        </Button>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Fournisseur</th>
                <th>Téléphone</th>
                <th>Email</th>
                <th>Adresse</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageLoading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i}>{[...Array(5)].map((_, j) => <td key={j}><div className="skeleton h-4 rounded" /></td>)}</tr>
                ))
              ) : fournisseurs.length === 0 ? (
                <tr><td colSpan={5}><EmptyState icon="🏭" title="Aucun fournisseur" subtitle="Ajoutez vos fournisseurs pour les associer aux approvisionnements." /></td></tr>
              ) : fournisseurs.map((f, i) => (
                <motion.tr key={f.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg,#f59e0b,#f97316)' }}>
                        {f.nom[0].toUpperCase()}
                      </div>
                      <span className="font-semibold">{f.nom}</span>
                    </div>
                  </td>
                  <td className="text-slate-500">{f.telephone || '—'}</td>
                  <td className="text-slate-500 text-xs">{f.email || '—'}</td>
                  <td className="text-slate-500 text-xs truncate max-w-xs">{f.adresse || '—'}</td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => {
                          setEditing(f);
                          setForm({ nom: f.nom, telephone: f.telephone || '', email: f.email || '', adresse: f.adresse || '' });
                          setShowModal(true);
                        }}
                        className="text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Modifier
                      </button>
                      <span className="text-slate-200">|</span>
                      <button
                        onClick={() => handleSupprimer(f)}
                        className="text-xs font-semibold text-red-400 hover:text-red-600 hover:underline"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {fournisseurs.length > 0 && (
          <div className="px-4 py-3 border-t border-slate-50 text-xs text-slate-400">
            {fournisseurs.length} fournisseur(s)
          </div>
        )}
      </Card>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nom du fournisseur *" required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} placeholder="Ex: SONACHIM, CFAO..." />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Téléphone" type="tel" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <Input label="Adresse" value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button type="submit" variant="primary" className="flex-1" loading={loading}>Enregistrer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
