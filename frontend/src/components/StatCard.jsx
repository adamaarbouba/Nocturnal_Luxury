export default function StatCard({ icon, trend, label, value, footer }) {
  return (
    <div className="group glass hairline hover-lift card-glow relative overflow-hidden rounded-2xl p-6 animate-fade-up">
      <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#A0717F]/20 blur-3xl transition-opacity duration-500 opacity-60 group-hover:opacity-100" />
      <div className="relative flex items-start justify-between gap-3 mb-5">
        {icon ? (
          <div className="btn-rose inline-flex items-center justify-center w-12 h-12 rounded-xl shrink-0 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105">
            {icon}
          </div>
        ) : <span />}

        {trend && (
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${trend.positive ? 'bg-emerald-400/10 text-emerald-300 border-emerald-300/25' : 'bg-rose-500/10 text-rose-300 border-rose-300/30'}`}>
            {trend.positive ? '↑ ' : '↓ '}{trend.text}
          </span>
        )}
      </div>

      <h3 className="relative font-sans text-[11px] font-semibold uppercase mb-1.5 text-[#CFCBCA]/70" style={{ letterSpacing: '0.2em' }}>{label}</h3>
      <p className="relative font-serif text-4xl lg:text-5xl font-semibold text-[#EAD3CD] leading-none">{value}</p>

      {footer && <p className="relative text-xs text-[#CFCBCA]/70 mt-4 pt-3 border-t border-[#EAD3CD]/10">{footer}</p>}
    </div>
  )
}
