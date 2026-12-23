import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import Breadcrumbs from '../../components/Breadcrumbs'

// Presentation helpers shared by the guest + profile pages (no data logic here).

export function Ambient() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden -z-0" style={{ WebkitMaskImage: 'radial-gradient(ellipse 70% 100% at 50% 0%, #000 30%, transparent 100%)', maskImage: 'radial-gradient(ellipse 70% 100% at 50% 0%, #000 30%, transparent 100%)' }}>
      <div className="animate-aurora absolute -top-40 -right-24 w-[520px] h-[520px] rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, rgba(160,113,127,0.35), transparent 65%)' }} />
      <div className="animate-aurora absolute -top-20 -left-32 w-[420px] h-[420px] rounded-full blur-3xl opacity-50" style={{ background: 'radial-gradient(circle, rgba(234,211,205,0.12), transparent 65%)', animationDelay: '-6s' }} />
    </div>
  )
}

// Dramatic serif page header: eyebrow + display heading + ornamental rule.
export function PageHeader({ eyebrow, title, subtitle, actions, crumbs, size = 'lg', children }) {
  return (
    <header className="relative mb-10 sm:mb-14">
      {crumbs && <Breadcrumbs links={crumbs} />}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow animate-fade-up mb-4" style={{ '--i': 0 }}>{eyebrow}</p>}
          <h1 className={`${size === 'xl' ? 'display-xl' : 'display-lg'} animate-fade-up break-words`} style={{ '--i': 1 }}>{title}</h1>
          {subtitle && (
            <p className="animate-fade-up mt-4 text-sm sm:text-base text-[#CFCBCA]/70 max-w-xl leading-relaxed" style={{ '--i': 2 }}>{subtitle}</p>
          )}
        </div>
        {actions && <div className="animate-fade-up shrink-0" style={{ '--i': 3 }}>{actions}</div>}
      </div>
      {children}
      <div className="line-grow mt-8 h-px w-full" style={{ '--i': 3, background: 'linear-gradient(90deg, rgba(181,130,144,0.7), rgba(234,211,205,0.08) 60%, transparent)' }} />
    </header>
  )
}

export function Section({ title, count, className = '', children }) {
  return (
    <section className={`mb-14 ${className}`}>
      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] mb-7 flex items-center gap-4">
        <span className="w-8 h-px bg-[#b58290]" />
        {title}
        {count != null && (
          <span className="font-sans text-[11px] font-bold tracking-[0.2em] text-[#d9b0bb] bg-[#A0717F]/15 border border-[#A0717F]/30 px-3 py-1 rounded-full">{count}</span>
        )}
      </h2>
      {children}
    </section>
  )
}

export function Stars({ value = 0, size = 'w-5 h-5', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`} role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} viewBox="0 0 24 24" className={`${size} shrink-0`} fill={i <= value ? 'url(#nl-star-grad)' : 'transparent'} stroke={i <= value ? '#d9a9b5' : 'rgba(234,211,205,0.25)'} strokeWidth="1.5" strokeLinejoin="round"
          style={i <= value ? { filter: 'drop-shadow(0 0 6px rgba(181,130,144,0.55))' } : undefined}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id="nl-star-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f0cdd5" />
            <stop offset="55%" stopColor="#b58290" />
            <stop offset="100%" stopColor="#c99a86" />
          </linearGradient>
        </defs>
      </svg>
    </span>
  )
}

export function EmptyState({ icon = 'sparkles', title, text, action, className = '' }) {
  return (
    <div className={`glass hairline relative overflow-hidden rounded-[1.75rem] px-6 py-14 sm:py-20 text-center animate-scale-in ${className}`}>
      <div aria-hidden="true" className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, rgba(160,113,127,0.3), transparent 70%)' }} />
      <div className="relative">
        <div className="animate-float mx-auto w-20 h-20 rounded-full flex items-center justify-center mb-7 border border-[#b58290]/40" style={{ background: 'linear-gradient(145deg, rgba(160,113,127,0.25), rgba(26,21,21,0.4))', boxShadow: '0 0 40px -8px rgba(160,113,127,0.6)' }}>
          <Icon name={icon} size="lg" className="text-[#d9b0bb]" />
        </div>
        <h3 className="display-md mb-3">{title}</h3>
        {text && <p className="text-sm text-[#CFCBCA]/70 leading-relaxed mx-auto max-w-md">{text}</p>}
        {action && <div className="mt-8 flex justify-center">{action}</div>}
      </div>
    </div>
  )
}

export function CtaLink({ to, children, icon, variant = 'primary', className = '' }) {
  const base = 'press btn-shine inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] '
  const v = variant === 'primary'
    ? 'btn-rose'
    : 'text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50'
  return (
    <Link to={to} className={`${base}${v} ${className}`}>
      {icon && <Icon name={icon} size="sm" />}
      {children}
    </Link>
  )
}

export function Pager({ current, last, onPage }) {
  if (!last || last <= 1) return null
  return (
    <nav className="mt-14 flex justify-center gap-2 flex-wrap" aria-label="Pagination">
      {Array.from({ length: last }, (_, i) => i + 1).map(p => (
        <button key={p} type="button" onClick={() => onPage(p)}
          className={`press min-w-11 h-11 px-3 text-xs font-bold tracking-widest border rounded-full transition-all duration-300 ${p === current
            ? 'btn-rose border-transparent'
            : 'text-[#CFCBCA] glass hover:border-[#b58290]/60 hover:text-white hover:-translate-y-0.5'}`}>
          {p}
        </button>
      ))}
    </nav>
  )
}

// Skeleton loaders -----------------------------------------------------------
export function HeaderSkeleton() {
  return (
    <div className="mb-12" aria-hidden="true">
      <div className="skeleton h-3 w-28 mb-5" />
      <div className="skeleton h-14 w-3/4 max-w-xl mb-4" />
      <div className="skeleton h-4 w-2/3 max-w-md" />
    </div>
  )
}

export function CardGridSkeleton({ count = 6, cols = 'md:grid-cols-2 lg:grid-cols-3', tall = true }) {
  return (
    <div className={`grid grid-cols-1 ${cols} gap-6 sm:gap-8`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="glass rounded-[1.75rem] overflow-hidden">
          {tall && <div className="skeleton h-52 rounded-none" />}
          <div className="p-6 space-y-3">
            <div className="skeleton h-6 w-2/3" />
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-4/5" />
            <div className="skeleton h-9 w-1/3 mt-4" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function PageSkeleton({ variant = 'grid' }) {
  return (
    <div role="status" aria-label="Loading" className="relative">
      <HeaderSkeleton />
      {variant === 'grid' && <CardGridSkeleton />}
      {variant === 'list' && <CardGridSkeleton count={3} cols="" tall={false} />}
      {variant === 'split' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" aria-hidden="true">
          <div className="lg:col-span-2 glass rounded-[1.75rem] p-8 space-y-5">
            <div className="skeleton h-6 w-1/3" />
            <div className="skeleton h-14 w-full" />
            <div className="skeleton h-14 w-full" />
            <div className="skeleton h-28 w-full" />
          </div>
          <div className="glass rounded-[1.75rem] p-8 space-y-4">
            <div className="skeleton h-6 w-1/2" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-10 w-2/3" />
          </div>
        </div>
      )}
      <span className="sr-only">Loading…</span>
    </div>
  )
}

export function NotFound({ children }) {
  return (
    <EmptyState icon="alert" title={children} text="It may have been moved or removed." action={<CtaLink to="/guest/dashboard" variant="ghost">Back to dashboard</CtaLink>} />
  )
}

// Initials avatar with a rotating gradient ring.
export function Avatar({ name = '', size = 'w-28 h-28', text = 'text-4xl' }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(s => s.charAt(0).toUpperCase()).join('') || '?'
  return (
    <div className={`relative ${size} shrink-0`}>
      <div aria-hidden="true" className="animate-spin-slow absolute -inset-1.5 rounded-full" style={{ background: 'conic-gradient(from 0deg, #d9a9b5, #A0717F, rgba(234,211,205,0.1), #c99a86, #d9a9b5)', filter: 'blur(0.3px)' }} />
      <div className={`animate-glow-pulse relative w-full h-full rounded-full flex items-center justify-center font-serif font-semibold text-white ${text}`}
        style={{ background: 'linear-gradient(145deg, #b58290, #4E3B46 80%)', boxShadow: 'inset 0 0 0 4px #2A2729' }}>
        {initials}
      </div>
    </div>
  )
}
