const variants = {
  primary: 'bg-[#A0717F]/15 text-[#e3b9c4] border-[#A0717F]/35',
  secondary: 'bg-[#EAD3CD]/8 text-[#CFCBCA] border-[#EAD3CD]/15',
  accent: 'bg-[#EAD3CD]/12 text-[#EAD3CD] border-[#EAD3CD]/25',
  success: 'bg-emerald-400/10 text-emerald-300 border-emerald-300/25',
  warning: 'bg-amber-400/10 text-amber-300 border-amber-300/25',
  danger: 'bg-rose-500/10 text-rose-300 border-rose-300/30',
}

export default function Badge({ variant = 'primary', className = '', children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold uppercase tracking-wider ${variants[variant] ?? variants.primary} ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {children}
    </span>
  )
}
