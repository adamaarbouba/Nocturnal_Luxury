import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'

// Shared presentation helpers for the admin / cleaner / inspector / staff pages.

export const ucfirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '')

/** Soft drifting colour orbs behind the page content. */
export function Aurora() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: 0 }} aria-hidden="true">
      <div className="animate-aurora absolute -top-40 -right-32 w-[560px] h-[560px] rounded-full blur-3xl" style={{ background: 'rgba(160,113,127,0.16)' }} />
      <div className="animate-aurora absolute -bottom-48 -left-40 w-[620px] h-[620px] rounded-full blur-3xl" style={{ background: 'rgba(234,211,205,0.05)', animationDelay: '-8s' }} />
    </div>
  )
}

/** Eyebrow + serif display heading + optional subtitle and right-hand slot. */
export function PageHeader({ eyebrow, title, subtitle, children, size = 'lg' }) {
  return (
    <header className="mb-10 sm:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 relative">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow animate-fade-up mb-4">{eyebrow}</p>}
        <h1 className={`${size === 'md' ? 'display-md' : 'display-lg'} animate-fade-up break-words`} style={{ '--i': 1 }}>{title}</h1>
        {subtitle && <p className="animate-fade-up mt-4 text-sm sm:text-base text-[#CFCBCA]/75 max-w-2xl" style={{ '--i': 2 }}>{subtitle}</p>}
      </div>
      {children && <div className="animate-fade-up flex flex-wrap items-center gap-3 shrink-0" style={{ '--i': 3 }}>{children}</div>}
      <span className="line-grow absolute left-0 right-0 bottom-0 h-px" style={{ '--i': 3, background: 'linear-gradient(90deg, rgba(181,130,144,0.6), rgba(234,211,205,0.08) 70%, transparent)' }} />
    </header>
  )
}

/** Animated number. Time-based rAF with a timeout fallback that always lands on the true value. */
export function CountUp({ value, duration = 1400 }) {
  const str = String(value)
  const m = str.match(/^(-?\d+(?:\.\d+)?)(.*)$/)
  const target = m ? Number(m[1]) : null
  const suffix = m ? m[2] : ''
  const decimals = m && m[1].includes('.') ? m[1].split('.')[1].length : 0
  const [shown, setShown] = useState(target)
  const raf = useRef(0)

  useEffect(() => {
    if (target === null) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || target === 0) { setShown(target); return undefined }
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      setShown(target * (1 - Math.pow(1 - p, 4)))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    setShown(0)
    raf.current = requestAnimationFrame(tick)
    const done = setTimeout(() => { cancelAnimationFrame(raf.current); setShown(target) }, duration + 250)
    return () => { cancelAnimationFrame(raf.current); clearTimeout(done) }
  }, [target, duration])

  if (target === null) return <>{str}</>
  const out = decimals ? Number(shown).toFixed(decimals) : Math.round(shown)
  return <span className="tabular-nums">{out}{suffix}</span>
}

/** Shimmering placeholder blocks used instead of plain "Loading...". */
export function PageSkeleton({ rows = 4, cards = 0, label = 'Loading' }) {
  return (
    <div className="relative z-10" role="status" aria-label={label}>
      <div className="skeleton h-3 w-32 mb-5" />
      <div className="skeleton h-12 w-3/4 max-w-md mb-4" />
      <div className="skeleton h-4 w-1/2 max-w-sm mb-12" />
      {cards > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {Array.from({ length: cards }, (_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
        </div>
      )}
      <div className="space-y-4">
        {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton h-20 rounded-2xl" style={{ opacity: 1 - i * 0.12 }} />)}
      </div>
      <span className="sr-only">{label}…</span>
    </div>
  )
}

export function ErrorState({ children }) {
  return (
    <div className="glass hairline rounded-3xl p-12 sm:p-16 text-center max-w-xl mx-auto animate-scale-in relative z-10">
      <div className="mx-auto mb-5 w-14 h-14 rounded-full flex items-center justify-center border border-rose-300/30 bg-rose-500/10 text-rose-300"><Icon name="alert" /></div>
      <p className="font-serif text-2xl text-[#EAD3CD]">{children}</p>
    </div>
  )
}

export function EmptyState({ icon = 'sparkles', title, children, action, className = '' }) {
  return (
    <div className={`relative z-10 p-10 sm:p-16 text-center animate-fade-up ${className}`}>
      <div className="relative mx-auto mb-7 w-20 h-20">
        <span className="animate-glow-pulse absolute inset-0 rounded-full" />
        <div className="relative w-20 h-20 rounded-full surface-raised flex items-center justify-center animate-float">
          <Icon name={icon} className="w-8! h-8! text-[#b58290]" />
        </div>
      </div>
      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] mb-3">{title}</h3>
      {children && <p className="text-sm text-[#CFCBCA]/70 mx-auto leading-relaxed" style={{ maxWidth: '28rem' }}>{children}</p>}
      {action && <div className="mt-8 flex justify-center">{action}</div>}
    </div>
  )
}

const tones = {
  pending: 'bg-amber-400/10 text-amber-300 border-amber-300/30',
  approved: 'bg-emerald-400/10 text-emerald-300 border-emerald-300/30',
  rejected: 'bg-rose-500/10 text-rose-300 border-rose-300/30',
  neutral: 'bg-[#EAD3CD]/8 text-[#CFCBCA] border-[#EAD3CD]/15',
  rose: 'bg-[#A0717F]/15 text-[#e3b9c4] border-[#A0717F]/35',
}

/** Status pill with dot. `tone` is a key of the map above. */
export function Pill({ tone = 'neutral', pulse = false, className = '', children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold uppercase whitespace-nowrap ${tones[tone] ?? tones.neutral} ${className}`} style={{ letterSpacing: '0.16em' }}>
      <span className={`w-1.5 h-1.5 rounded-full bg-current ${pulse ? 'animate-glow-pulse' : ''}`} />
      {children}
    </span>
  )
}

/** Small uppercase label above a value. */
export function Label({ children, className = '' }) {
  return <p className={`text-[10px] font-bold uppercase text-[#b58290] ${className}`} style={{ letterSpacing: '0.24em' }}>{children}</p>
}

export function BackLink({ to, children }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 text-xs font-semibold uppercase text-[#CFCBCA] hover:text-[#EAD3CD] transition-colors mb-6" style={{ letterSpacing: '0.18em' }}>
      <Icon name="arrow-left" className="w-4! h-4!" />{children}
    </Link>
  )
}

export function Avatar({ name, size = 'md' }) {
  const s = size === 'lg' ? 'w-16 h-16 text-3xl' : size === 'sm' ? 'w-7 h-7 text-xs' : 'w-10 h-10 text-lg'
  return (
    <span className={`${s} btn-rose rounded-full inline-flex items-center justify-center font-serif font-semibold shrink-0 uppercase`}>
      {(name || '?').trim().charAt(0)}
    </span>
  )
}

/** Modal shell: blurred backdrop + scale-in glass panel. */
export function Modal({ onClose, children }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in" style={{ background: 'rgba(26,21,21,0.82)', backdropFilter: 'blur(8px)' }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="glass-strong hairline animate-scale-in rounded-3xl p-7 sm:p-10 w-full max-w-md relative overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}
