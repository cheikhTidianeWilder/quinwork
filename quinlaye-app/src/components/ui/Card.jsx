export function Card({ children, className = '', hover = true, padding = true }) {
  return (
    <div className={`card ${hover ? '' : '!shadow-none hover:!shadow-none'} ${padding ? 'p-6' : ''} ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div>
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon, gradient = 'grad-indigo', sub, trend }) {
  return (
    <div className={`card animate-fade-in p-5 text-white ${gradient} border-0`} style={{ boxShadow: 'none' }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-white/70 uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {sub && <p className="text-xs text-white/60 mt-1.5">{sub}</p>}
        </div>
        <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-xl flex-shrink-0">
          {icon}
        </div>
      </div>
      {trend !== undefined && (
        <div className={`mt-3 text-xs font-medium ${trend >= 0 ? 'text-green-200' : 'text-red-200'}`}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% vs hier
        </div>
      )}
    </div>
  );
}
