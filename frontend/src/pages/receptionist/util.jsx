// Shared helpers for receptionist pages (formats + presentation primitives).
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'

export const money = (n, dec = 2) =>
  Number(n ?? 0).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

export const fmtMonthDay = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })

export const pad5 = (id) => String(id).padStart(5, '0')

export const statusBadgeStyle = (status) =>
  ({
    pending: { background: 'rgba(234, 179, 8, 0.1)', borderColor: 'rgba(234, 179, 8, 0.3)', color: '#FACC15' },
    confirmed: { background: 'rgba(59, 130, 246, 0.1)', borderColor: 'rgba(59, 130, 246, 0.3)', color: '#60A5FA' },
    checked_in: { background: 'rgba(34, 197, 94, 0.1)', borderColor: 'rgba(34, 197, 94, 0.3)', color: '#4ADE80' },
    checked_out: { background: 'rgba(168, 85, 247, 0.1)', borderColor: 'rgba(168, 85, 247, 0.3)', color: '#C084FC' },
  }[status] ?? { background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)', color: '#F87171' })

export const paymentBadgeStyle = (status) =>
  ({
    paid: { background: 'rgba(34, 197, 94, 0.1)', borderColor: 'rgba(34, 197, 94, 0.3)', color: '#4ADE80' },
    pending: { background: 'rgba(234, 179, 8, 0.1)', borderColor: 'rgba(234, 179, 8, 0.3)', color: '#FACC15' },
  }[status] ?? { background: 'rgba(207, 203, 202, 0.05)', borderColor: 'rgba(207, 203, 202, 0.2)', color: '#CFCBCA' })

// ---------------------------------------------------------------------------
// Shared presentation helpers for the receptionist pages.
// ---------------------------------------------------------------------------
const STATUS_TONE = {
  pending: 'bg-amber-400/10 text-amber-300 border-amber-300/30',
  confirmed: 'bg-sky-400/10 text-sky-300 border-sky-300/30',
  checked_in: 'bg-emerald-400/10 text-emerald-300 border-emerald-300/30',
  checked_out: 'bg-violet-400/10 text-violet-300 border-violet-300/30',
}
const PAY_TONE = {
  paid: 'bg-emerald-400/10 text-emerald-300 border-emerald-300/30',
  pending: 'bg-amber-400/10 text-amber-300 border-amber-300/30',
}

export function StatusBadge({ status, className = '' }) {
  const tone = STATUS_TONE[status] ?? 'bg-rose-500/10 text-rose-300 border-rose-300/30'
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-widest whitespace-nowrap ${tone} ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {String(status).replace('_', ' ')}
    </span>
  )
}

export function PayBadge({ status, className = '' }) {
  const tone = PAY_TONE[status] ?? 'bg-[#CFCBCA]/5 text-[#CFCBCA] border-[#CFCBCA]/20'
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-widest whitespace-nowrap ${tone} ${className}`}>
      <Icon name="lock" size="xs" />
      {status}
    </span>
  )
}

// Animated number. Starts from 0, eases to `value` with rAF, and a timer
// guarantees the final value even when frames are throttled or JS is slow.
export function CountUp({ value, duration = 1100 }) {
  const target = Number(value) || 0
  const [shown, setShown] = useState(0)
  const raf = useRef(0)

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce || target === 0) { setShown(target); return undefined }
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      setShown(Math.round(target * (1 - Math.pow(1 - p, 4))))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    const done = setTimeout(() => setShown(target), duration + 250)
    return () => { cancelAnimationFrame(raf.current); clearTimeout(done) }
  }, [target, duration])

  return <span className="tabular-nums">{shown}</span>
}

export function BackLink({ to, children }) {
  return (
    <Link to={to} className="press group inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-widest text-[#CFCBCA] border border-[#EAD3CD]/15 hover:border-[#b58290]/60 hover:text-[#EAD3CD] hover:bg-[#EAD3CD]/5 transition-colors">
      <Icon name="arrow-left" size="sm" className="transition-transform duration-300 group-hover:-translate-x-1" /> {children}
    </Link>
  )
}

export function PageHeader({ eyebrow, title, subtitle, center = false, children }) {
  return (
    <header className={`relative mb-10 sm:mb-12 ${center ? 'text-center' : ''}`}>
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#A0717F]/15 blur-3xl animate-aurora" />
      <div className={`relative flex flex-col gap-5 ${center ? 'items-center' : 'md:flex-row md:items-end md:justify-between'}`}>
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow mb-3 animate-fade-up" style={{ '--i': 0 }}>{eyebrow}</p>}
          <h1 className="display-lg break-words animate-fade-up" style={{ '--i': 1 }}>{title}</h1>
          {subtitle && <p className="mt-3 text-sm sm:text-base text-[#CFCBCA]/80 italic animate-fade-up" style={{ '--i': 2 }}>{subtitle}</p>}
          <div className={`mt-5 h-px w-40 line-grow ${center ? 'mx-auto' : ''}`} style={{ '--i': 3, background: 'var(--rose-gold)' }} />
        </div>
        {children && <div className="animate-fade-up shrink-0" style={{ '--i': 3 }}>{children}</div>}
      </div>
    </header>
  )
}

export function EmptyState({ icon = 'calendar', children, action }) {
  return (
    <div className="glass hairline rounded-3xl px-6 py-16 text-center animate-scale-in">
      <div className="relative mx-auto mb-6 w-20 h-20 flex items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-[#b58290]/30 animate-spin-slow" style={{ borderStyle: 'dashed' }} />
        <span className="absolute inset-2 rounded-full bg-[#A0717F]/15 animate-glow-pulse" />
        <Icon name={icon} size="lg" className="relative text-[#d9a9b5] animate-float" />
      </div>
      <p className="font-serif text-2xl text-[#EAD3CD]">{children}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  )
}

export function Section({ icon, title, children, className = '', i = 0 }) {
  return (
    <section className={`glass hairline rounded-3xl p-6 sm:p-8 animate-fade-up ${className}`} style={{ '--i': i }}>
      {title && (
        <h3 className="font-serif text-2xl text-[#EAD3CD] mb-6 flex items-center gap-3">
          {icon && <span className="btn-rose inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0"><Icon name={icon} size="sm" /></span>}
          {title}
        </h3>
      )}
      {children}
    </section>
  )
}

export function Label({ children, className = '' }) {
  return <p className={`text-[10px] font-semibold uppercase text-[#CFCBCA]/60 mb-1.5 ${className}`} style={{ letterSpacing: '0.2em' }}>{children}</p>
}

export function FieldLabel({ children }) {
  return <label className="block text-[11px] font-semibold uppercase text-[#CFCBCA]/80 mb-2" style={{ letterSpacing: '0.18em' }}>{children}</label>
}

export function FieldError({ children }) {
  return children ? <p className="animate-fade-up mt-1.5 text-xs text-rose-300">{children}</p> : null
}

// Step-style indicator. steps: [{ label, done }]
export function Steps({ steps }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3 mb-8 animate-fade-in">
      {steps.map((s, idx) => (
        <li key={s.label} className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 last:flex-none">
          <span className={`w-8 h-8 shrink-0 rounded-full border flex items-center justify-center text-xs font-bold transition-all duration-500 ${s.done ? 'btn-rose border-transparent' : 'border-[#EAD3CD]/20 text-[#CFCBCA]/70'}`}>
            {s.done ? <Icon name="checkmark" size="xs" /> : idx + 1}
          </span>
          <span className={`hidden sm:block text-[11px] font-semibold uppercase truncate ${s.done ? 'text-[#EAD3CD]' : 'text-[#CFCBCA]/60'}`} style={{ letterSpacing: '0.16em' }}>{s.label}</span>
          {idx < steps.length - 1 && <span className={`h-px flex-1 transition-colors duration-500 ${s.done ? 'bg-[#b58290]' : 'bg-[#EAD3CD]/15'}`} />}
        </li>
      ))}
    </ol>
  )
}

// Skeleton placeholders -----------------------------------------------------
export function PageSkeleton({ stats = 0, rows = 3 }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skeleton h-3 w-40 mb-4" />
      <div className="skeleton h-12 w-3/4 max-w-md mb-10" />
      {stats > 0 && (
        <div className={`grid grid-cols-1 ${stats === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-5 mb-10`}>
          {Array.from({ length: stats }).map((_, i) => <div key={i} className="skeleton h-40 rounded-3xl" />)}
        </div>
      )}
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton h-28 rounded-3xl" />)}
      </div>
    </div>
  )
}

// Prev/next pagination.
export function Pagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null
  const btn = (label, page, disabled, dir) => (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPage(page)}
      className="press group inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-widest text-[#EAD3CD] border border-[#EAD3CD]/15 hover:border-[#b58290]/60 hover:bg-[#EAD3CD]/5 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
    >
      {dir === 'prev' && <Icon name="arrow-left" size="sm" />}
      {label}
      {dir === 'next' && <Icon name="arrow-right" size="sm" />}
    </button>
  )
  return (
    <div className="glass mt-8 rounded-2xl p-4 flex items-center justify-between gap-3 animate-fade-up">
      {btn('Previous', meta.current_page - 1, meta.current_page <= 1, 'prev')}
      <span className="text-[11px] uppercase tracking-widest text-[#CFCBCA]/60 text-center">
        Page {meta.current_page} of {meta.last_page}
      </span>
      {btn('Next', meta.current_page + 1, meta.current_page >= meta.last_page, 'next')}
    </div>
  )
}

// Room chip used in arrival/departure lists.
export function RoomChip({ item }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-[#1A1515]/40 border border-[#A0717F]/30 text-[#EAD3CD]">
      <Icon name="building" size="xs" className="text-[#b58290]" />
      {item.room.room_number} <span className="text-[#CFCBCA]/55">({item.room.room_type})</span>
    </span>
  )
}

// Shared guest row: avatar initial + name + email.
export function GuestCell({ user }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <span className="btn-rose w-10 h-10 shrink-0 rounded-full inline-flex items-center justify-center font-serif text-lg">{(user.name ?? '?').charAt(0).toUpperCase()}</span>
      <div className="min-w-0">
        <p className="font-serif text-lg text-[#EAD3CD] leading-tight truncate">{user.name}</p>
        <p className="text-xs text-[#CFCBCA]/70 truncate">{user.email}</p>
      </div>
    </div>
  )
}

// Arrival / departure list shared by CheckInIndex and CheckOutIndex.
// `cfg`: { dateKey, dateLabel, suitesLabel, balanceLabel, basePath, mobileCta, desktopCta, headers, primary }
export function MovementList({ list, cfg }) {
  const cta = (label) =>
    cfg.primary
      ? <span className="btn-rose btn-shine press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest">{label} <Icon name="arrow-right" size="xs" /></span>
      : <span className="press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest text-[#EAD3CD] border border-[#b58290]/60 hover:bg-[#A0717F] hover:text-white transition-colors">{label} <Icon name="arrow-right" size="xs" /></span>
  return (
    <>
      <div className="block xl:hidden space-y-5">
        {list.map((booking, idx) => (
          <div key={booking.id} className="glass hairline hover-lift card-glow rounded-3xl p-5 sm:p-6 animate-fade-up" style={{ '--i': Math.min(idx, 8) }}>
            <div className="mb-5 pb-5 border-b border-[#EAD3CD]/10"><GuestCell user={booking.user} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <Label>{cfg.dateLabel}</Label>
                <p className="text-sm font-semibold text-[#EAD3CD] flex items-center gap-2"><Icon name="calendar" size="xs" className="text-[#b58290]" />{fmtDate(booking[cfg.dateKey])}</p>
              </div>
              <div>
                <Label>{cfg.suitesLabel}</Label>
                <div className="flex flex-wrap gap-1.5">{booking.booking_items.map((item) => <RoomChip key={item.id} item={item} />)}</div>
              </div>
            </div>
            <div className="flex flex-wrap justify-between items-center gap-4 pt-5 border-t border-[#EAD3CD]/10">
              <div>
                <Label>{cfg.balanceLabel}</Label>
                <p className="font-serif text-3xl text-gradient-rose leading-none">${money(booking.total_amount)}</p>
              </div>
              <Link to={`${cfg.basePath}/${booking.id}`}>{cta(cfg.mobileCta)}</Link>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden xl:block glass hairline rounded-3xl overflow-hidden animate-fade-up">
        <div className="scroll-x">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-[#1A1515]/40 border-b border-[#EAD3CD]/10">
              <tr>
                {cfg.headers.map((h, i) => (
                  <th key={i} className={`px-6 py-5 text-[11px] font-semibold uppercase text-[#b58290] ${i === cfg.headers.length - 1 ? 'text-right' : ''}`} style={{ letterSpacing: '0.18em' }}>{h || 'Action'}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAD3CD]/8">
              {list.map((booking, idx) => (
                <tr key={booking.id} className="transition-colors duration-300 hover:bg-[#A0717F]/10 animate-fade-up" style={{ '--i': Math.min(idx, 10) }}>
                  <td className="px-6 py-4"><GuestCell user={booking.user} /></td>
                  <td className="px-6 py-4 text-sm font-semibold text-[#CFCBCA]">{fmtDate(booking[cfg.dateKey])}</td>
                  <td className="px-6 py-4"><div className="flex flex-wrap gap-2">{booking.booking_items.map((item) => <RoomChip key={item.id} item={item} />)}</div></td>
                  <td className="px-6 py-4"><span className="font-serif text-2xl text-gradient-rose">${money(booking.total_amount)}</span></td>
                  <td className="px-6 py-4 text-right"><Link to={`${cfg.basePath}/${booking.id}`}>{cta(cfg.desktopCta)}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

// Animated confirmation shown briefly after a successful check-in/out.
export function SuccessPanel({ title, message }) {
  return (
    <div className="glass-strong hairline rounded-3xl px-6 py-16 text-center animate-scale-in" role="status">
      <div className="relative mx-auto mb-8 w-28 h-28 flex items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-[#A0717F]/30 animate-glow-pulse" />
        <span className="absolute inset-[-14px] rounded-full border border-[#b58290]/40 animate-spin-slow" style={{ borderStyle: 'dashed' }} />
        <span className="btn-rose relative w-24 h-24 rounded-full inline-flex items-center justify-center animate-scale-in">
          <svg viewBox="0 0 24 24" className="w-12 h-12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4 4L19 7" pathLength="1" style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: 'nl-draw 0.7s 0.3s ease forwards' }} />
          </svg>
        </span>
      </div>
      <h2 className="display-md mb-2 animate-fade-up" style={{ '--i': 2 }}>{title}</h2>
      {message && <p className="text-[#CFCBCA]/80 animate-fade-up" style={{ '--i': 3 }}>{message}</p>}
      <style>{'@keyframes nl-draw { to { stroke-dashoffset: 0; } } @media (prefers-reduced-motion: reduce) { path[pathLength] { stroke-dashoffset: 0 !important; animation: none !important; } }'}</style>
    </div>
  )
}

// Compact key/value block used on arrival/departure screens.
export function Fact({ label, children, className = '' }) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      <div className="text-[#EAD3CD]">{children}</div>
    </div>
  )
}

export function StepCard({ n, title, done = true, i = 0, children }) {
  return (
    <section className="relative animate-fade-up" style={{ '--i': i }}>
      <h3 className="font-serif text-2xl text-[#EAD3CD] mb-5 flex items-center gap-4">
        <span className={`w-9 h-9 shrink-0 rounded-full inline-flex items-center justify-center text-sm font-bold font-sans ${done ? 'btn-rose' : 'border border-[#b58290]/50 text-[#d9a9b5]'}`}>
          {done ? <Icon name="checkmark" size="sm" /> : n}
        </span>
        {title}
      </h3>
      <div className="sm:pl-[3.25rem]">{children}</div>
    </section>
  )
}
