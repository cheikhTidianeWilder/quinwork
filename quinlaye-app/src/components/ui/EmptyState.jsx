export function EmptyState({ icon = '📭', title = 'Aucune donnée', subtitle = 'Rien à afficher pour le moment.' }) {
  return (
    <div className="empty-state">
      <div className="text-5xl opacity-30">{icon}</div>
      <div>
        <p className="text-sm font-semibold text-slate-400">{title}</p>
        <p className="text-xs text-slate-300 mt-1 text-center">{subtitle}</p>
      </div>
    </div>
  );
}
