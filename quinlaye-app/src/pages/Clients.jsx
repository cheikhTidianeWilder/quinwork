import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { getApiError } from '../api/errors';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

function formatCFA(n) { return new Intl.NumberFormat('fr-FR').format(n) + ' FCFA'; }

const emptyForm = { nom: '', telephone: '', email: '', adresse: '' };

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showReglement, setShowReglement] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [montantReglement, setMontantReglement] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = async () => {
    const r = await api.get('/clients', { params: search ? { search } : {} });
    setClients(r.data);
    setPageLoading(false);
  };
  useEffect(() => { load(); }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) { await api.put(`/clients/${editing.id}`, form); toast.success('Client modifié.', { icon: '✅' }); }
      else         { await api.post('/clients', form);               toast.success('Client ajouté.', { icon: '✅' }); }
      setShowModal(false); load();
    } catch (err) { toast.error(getApiError(err)); }
    finally       { setLoading(false); }
  };

  const handleReglement = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await api.post(`/clients/${showReglement.id}/regler-credit`, { montant: Number(montantReglement) });
      toast.success(`Crédit réglé. Solde restant : ${formatCFA(r.data.solde_restant)}`, { icon: '💚', duration: 5000 });
      setShowReglement(null); setMontantReglement(''); load();
    } catch (err) { toast.error(getApiError(err)); }
    finally       { setLoading(false); }
  };

  const totalCredit = clients.reduce((s, c) => s + Number(c.solde_credit || 0), 0);

  return (
    <div className="space-y-5">
      {totalCredit > 0 && (
        <div className="rounded-2xl px-5 py-4 flex items-center gap-4 border"
          style={{ background: 'linear-gradient(135deg,#fff7ed,#fffbeb)', borderColor: '#fed7aa' }}>
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="font-semibold text-slate-800 text-sm">Total crédit clients : <span className="text-orange-600">{formatCFA(totalCredit)}</span></p>
            <p className="text-xs text-slate-400 mt-0.5">{clients.filter((c) => c.solde_credit > 0).length} client(s) avec du crédit en cours.</p>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <div className="flex-1 relative">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par nom ou téléphone..."
            className="input-base pr-10 w-full" />
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">🔍</span>
        </div>
        <Button variant="primary" onClick={() => { setEditing(null); setForm(emptyForm); setShowModal(true); }}>+ Nouveau client</Button>
      </div>

      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr><th>Nom</th><th>Téléphone</th><th>Email</th><th className="text-right">Crédit</th><th className="text-right">Actions</th></tr>
            </thead>
            <tbody>
              {pageLoading ? (
                [...Array(4)].map((_, i) => <tr key={i}>{[...Array(5)].map((_, j) => <td key={j}><div className="skeleton h-4 rounded" /></td>)}</tr>)
              ) : clients.length === 0 ? (
                <tr><td colSpan={5}><EmptyState icon="👥" title="Aucun client" subtitle="Ajoutez vos premiers clients." /></td></tr>
              ) : clients.map((c, i) => (
                <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                        {c.nom[0].toUpperCase()}
                      </div>
                      <span className="font-semibold">{c.nom}</span>
                    </div>
                  </td>
                  <td className="text-slate-500">{c.telephone || '—'}</td>
                  <td className="text-slate-500 text-xs">{c.email || '—'}</td>
                  <td className="text-right">
                    {c.solde_credit > 0
                      ? <Badge color="orange" dot>{formatCFA(c.solde_credit)}</Badge>
                      : <span className="text-slate-300 text-xs">—</span>}
                  </td>
                  <td className="text-right space-x-3">
                    {c.solde_credit > 0 && (
                      <button onClick={() => { setShowReglement(c); setMontantReglement(c.solde_credit); }}
                        className="text-xs font-semibold text-emerald-600 hover:underline">Régler crédit</button>
                    )}
                    <button onClick={() => { setEditing(c); setForm({ nom: c.nom, telephone: c.telephone || '', email: c.email || '', adresse: c.adresse || '' }); setShowModal(true); }}
                      className="text-xs font-semibold text-indigo-600 hover:underline">Modifier</button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal client */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Modifier le client' : 'Nouveau client'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nom complet *" required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} placeholder="Ex: Mamadou Diallo" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Téléphone" type="tel" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} placeholder="77 xxx xx xx" />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@..." />
          </div>
          <Input label="Adresse" value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} placeholder="Quartier, ville..." />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button type="submit" variant="primary" className="flex-1" loading={loading}>Enregistrer</Button>
          </div>
        </form>
      </Modal>

      {/* Modal règlement crédit */}
      <Modal open={!!showReglement} onClose={() => setShowReglement(null)} title="Règlement de crédit" subtitle={showReglement ? `Solde actuel : ${formatCFA(showReglement.solde_credit)}` : ''}>
        <form onSubmit={handleReglement} className="space-y-4">
          <div className="px-4 py-3 rounded-xl bg-orange-50 border border-orange-100 text-sm text-orange-700 font-medium">
            Client : <strong>{showReglement?.nom}</strong> — Crédit : <strong>{formatCFA(showReglement?.solde_credit || 0)}</strong>
          </div>
          <Input
            label="Montant à régler (FCFA) *"
            type="number"
            min="0.01"
            max={showReglement?.solde_credit}
            required
            value={montantReglement}
            onChange={(e) => setMontantReglement(e.target.value)}
          />
          {montantReglement && showReglement && (
            <div className="text-xs text-slate-400">
              Solde restant après règlement : <strong className="text-slate-700">{formatCFA(Math.max(0, showReglement.solde_credit - Number(montantReglement)))}</strong>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowReglement(null)}>Annuler</Button>
            <Button type="submit" variant="primary" className="flex-1" loading={loading}>Confirmer le règlement</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
