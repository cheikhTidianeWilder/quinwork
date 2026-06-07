const map = {
  green: 'badge-green', orange: 'badge-orange', red: 'badge-red',
  blue: 'badge-blue', purple: 'badge-purple', slate: 'badge-slate',
};

export function Badge({ children, color = 'slate', dot = false }) {
  return (
    <span className={`badge ${map[color]}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full inline-block`} style={{ background: 'currentColor' }} />}
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const cfg = {
    payee:    { color: 'green',  label: 'Payée' },
    credit:   { color: 'orange', label: 'Crédit' },
    annulee:  { color: 'red',    label: 'Annulée' },
    entree:   { color: 'green',  label: '↑ Entrée' },
    sortie:   { color: 'red',    label: '↓ Sortie' },
    ajustement: { color: 'blue', label: 'Ajustement' },
    especes:  { color: 'green',  label: 'Espèces' },
    credit_pay: { color: 'orange', label: 'Crédit' },
    mobile_money: { color: 'blue', label: 'Mobile' },
    admin:    { color: 'purple', label: 'Admin' },
    vendeur:  { color: 'blue',   label: 'Vendeur' },
  };
  const c = cfg[status] || { color: 'slate', label: status };
  return <Badge color={c.color} dot>{c.label}</Badge>;
}
