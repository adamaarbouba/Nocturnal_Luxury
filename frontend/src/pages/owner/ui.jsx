import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

// Presentation helpers shared by the owner pages (no data logic here).

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Counts up with requestAnimationFrame. The initial render already shows the true
// value; the animation only dips to 0 and climbs back, and a timeout guarantees the
// final value even if frames are throttled.
export function CountUp({ value, decimals = 0, duration = 1300, prefix = '', suffix = '' }) {
  const target = Number(value) || 0
  const [n, setN] = useState(target)
  useEffect(() => {
    if (reducedMotion()) { setN(target); return }
    let raf
    const start = performance.now()
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration)
      setN(target * (1 - Math.pow(1 - p, 4)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    setN(0)
    raf = requestAnimationFrame(tick)
    const done = setTimeout(() => setN(target), duration + 250)
    return () => { cancelAnimationFrame(raf); clearTimeout(done) }
  }, [target, duration])
  return <>{prefix}{n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</>
}

// Horizontal bar whose fill grows in via CSS (no JS gating).
export function Bar({ pct, i = 0, tone = 'rose', className = '' }) {
  const w = Math.max(0, Math.min(100, Number(pct) || 0))
  const bg = tone === 'cream' ? 'linear-gradient(90deg,#CFCBCA,#EAD3CD)' : 'linear-gradient(90deg,#A0717F,#d9a9b5)'
  return (
    <div className={`h-2 rounded-full bg-[#1A1515]/60 overflow-hidden ${className}`}>
      <div className="line-grow h-full rounded-full" style={{ width: `${w}%`, background: bg, '--i': i, boxShadow: '0 0 14px rgba(181,130,144,0.55)' }} />
    </div>
  )
}

// SVG occupancy ring that draws itself.
export function Ring({ pct, size = 72 }) {
  const p = Math.max(0, Math.min(100, Number(pct) || 0))
  const r = 28
  const c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" className="shrink-0 -rotate-90" aria-hidden="true">
      <defs>
        <linearGradient id="nl-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9a9b5" />
          <stop offset="1" stopColor="#A0717F" />
        </linearGradient>
      </defs>
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(234,211,205,0.1)" strokeWidth="6" />
      <circle
        cx="36" cy="36" r={r} fill="none" stroke="url(#nl-ring)" strokeWidth="6" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)}
        style={{ animation: 'nl-ring 1.4s var(--ease-out-expo) both', '--circ': c }}
      />
      <style>{`@keyframes nl-ring{from{stroke-dashoffset:var(--circ)}}@media (prefers-reduced-motion:reduce){circle{animation:none!important}}`}</style>
    </svg>
  )
}

// Eyebrow + big serif heading + optional blurb and action slot.
export function PageHeader({ eyebrow, title, subtitle, actions, className = '' }) {
  return (
    <header className={`relative mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 ${className}`}>
      <div className="min-w-0">
        <p className="eyebrow animate-fade-up">{eyebrow}</p>
        <h1 className="display-lg mt-3 animate-fade-up break-words" style={{ '--i': 1 }}>{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-[#CFCBCA]/85 leading-relaxed animate-fade-up" style={{ '--i': 2 }}>{subtitle}</p>}
        <div className="line-grow mt-6 h-px w-40 bg-gradient-to-r from-[#b58290] to-transparent" style={{ '--i': 3 }} />
      </div>
      {actions && <div className="flex flex-wrap gap-3 animate-fade-up" style={{ '--i': 3 }}>{actions}</div>}
    </header>
  )
}

export function PageSkeleton({ rows = 3 }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skeleton h-3 w-28 mb-4" />
      <div className="skeleton h-14 w-2/3 max-w-lg mb-4" />
      <div className="skeleton h-4 w-1/2 max-w-md mb-10" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: rows * 1 }).map((_, i) => <div key={i} className="skeleton h-40 sm:h-44" style={{ animationDelay: `${i * 120}ms` }} />)}
      </div>
      <div className="skeleton h-64 mt-6" />
    </div>
  )
}

export function Panel({ title, eyebrow, action, children, className = '', i = 0, flush = false }) {
  return (
    <section className={`glass hairline rounded-[1.5rem] animate-fade-up overflow-hidden ${className}`} style={{ '--i': i }}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 pt-6 pb-4">
          <div className="min-w-0">
            {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
            {title && <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] leading-tight">{title}</h2>}
          </div>
          {action}
        </div>
      )}
      <div className={flush ? '' : 'px-5 sm:px-8 pb-6 sm:pb-8'}>{children}</div>
    </section>
  )
}

export function EmptyState({ title, text, action, to, mark = 'N' }) {
  return (
    <div className="glass hairline relative overflow-hidden rounded-[1.5rem] px-6 py-14 sm:py-20 text-center animate-scale-in">
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-72 h-72 rounded-full bg-[#A0717F]/20 blur-3xl animate-aurora" />
      <div className="relative">
        <div className="animate-float mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-[#b58290]/40 bg-[#1A1515]/40">
          <span className="font-serif text-4xl text-gradient-rose">{mark}</span>
        </div>
        <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#EAD3CD] mb-3">{title}</h3>
        {text && <p className="mx-auto max-w-md text-[#CFCBCA]/85 leading-relaxed">{text}</p>}
        {action && to && (
          <Link to={to} className="btn-rose btn-shine press mt-8 inline-flex items-center justify-center rounded-xl px-8 py-3.5 text-sm font-semibold tracking-wide">
            {action}
          </Link>
        )}
      </div>
    </div>
  )
}

// Compact status pill with a colour tone.
const tones = {
  rose: 'text-[#e3b9c4] border-[#A0717F]/45 bg-[#A0717F]/15',
  green: 'text-emerald-300 border-emerald-300/30 bg-emerald-400/10',
  red: 'text-rose-300 border-rose-300/35 bg-rose-500/10',
  amber: 'text-amber-300 border-amber-300/30 bg-amber-400/10',
  blue: 'text-sky-300 border-sky-300/30 bg-sky-400/10',
  violet: 'text-violet-300 border-violet-300/30 bg-violet-400/10',
  mist: 'text-[#CFCBCA] border-[#EAD3CD]/20 bg-[#EAD3CD]/8',
}
export function Pill({ tone = 'mist', children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${tones[tone] ?? tones.mist} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}

// Link-styled buttons for page actions.
export const btnPrimary = 'btn-rose btn-shine press inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold tracking-wide'
export const btnGhost = 'press inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAD3CD]/20 bg-[#EAD3CD]/5 px-6 py-3 text-sm font-semibold text-[#EAD3CD] transition hover:border-[#b58290]/60 hover:bg-[#EAD3CD]/10'
export const btnSm = 'press inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold tracking-wide'

// Decorative hotel banner: uses an image when the record has one, else an art gradient with monogram.
export function HotelArt({ hotel, className = 'h-44', children }) {
  const src = hotel.image ?? hotel.image_url ?? hotel.photo
  const seed = (hotel.id ?? 0) % 4
  const hues = [
    'radial-gradient(circle at 20% 20%,#b58290 0,transparent 55%),radial-gradient(circle at 85% 90%,#4E3B46 0,transparent 60%)',
    'radial-gradient(circle at 80% 10%,#c99a86 0,transparent 50%),radial-gradient(circle at 10% 90%,#A0717F 0,transparent 60%)',
    'radial-gradient(circle at 50% 0,#d9a9b5 0,transparent 55%),radial-gradient(circle at 0 100%,#383537 0,transparent 60%)',
    'radial-gradient(circle at 100% 50%,#A0717F 0,transparent 55%),radial-gradient(circle at 0 0,#EAD3CD 0,transparent 45%)',
  ]
  return (
    <div className={`relative overflow-hidden bg-[#2A2729] ${className}`}>
      {src ? (
        <img src={src} alt={hotel.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-110" />
      ) : (
        <>
          <div className="absolute inset-0 opacity-80 transition-transform duration-[900ms] group-hover:scale-110" style={{ backgroundImage: hues[seed] }} />
          <span className="absolute -right-2 -bottom-8 select-none font-serif text-[9rem] leading-none text-[#EAD3CD]/15">{(hotel.name ?? 'H').charAt(0)}</span>
        </>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#1A1515] via-[#1A1515]/30 to-transparent" />
      {children}
    </div>
  )
}

// Wraps a scrollable table inside a glass panel.
export function TableShell({ children, className = '' }) {
  return <div className={`scroll-x ${className}`}>{children}</div>
}
export const th = 'px-5 sm:px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-[#b58290] whitespace-nowrap'
export const td = 'px-5 sm:px-6 py-4 text-sm text-[#CFCBCA]'
