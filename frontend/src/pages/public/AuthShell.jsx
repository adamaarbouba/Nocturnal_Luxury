import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import Icon from '../../components/Icon'

// Shared split-screen shell for Login/Register (public pages only).
export function AuthShell({ title, subtitle, children, aside }) {
  return (
    <div className="font-sans text-[#CFCBCA] antialiased overflow-x-clip">
      <Navbar />
      <main className="page-enter grid lg:grid-cols-2 min-h-[calc(100vh-72px)]">
        {/* Brand panel */}
        <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden p-14 xl:p-20 vignette" style={{ background: 'linear-gradient(160deg, #2a2227 0%, #4E3B46 55%, #5c424d 100%)' }}>
          <div className="animate-aurora absolute -top-24 -left-24 w-[34rem] h-[34rem] rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, rgba(181,130,144,0.55), transparent 65%)' }} />
          <div className="animate-aurora absolute bottom-0 right-0 w-[30rem] h-[30rem] rounded-full blur-3xl opacity-40" style={{ background: 'radial-gradient(circle, rgba(234,211,205,0.35), transparent 65%)', animationDelay: '-8s' }} />
          <div className="animate-spin-slow absolute -right-40 top-1/3 w-[28rem] h-[28rem] rounded-full border border-[#EAD3CD]/10" />
          <div className="animate-spin-slow absolute -right-24 top-[38%] w-[20rem] h-[20rem] rounded-full border border-[#b58290]/20" style={{ animationDirection: 'reverse' }} />

          <Link to="/" className="relative z-10 font-serif text-2xl font-semibold text-[#EAD3CD] link-underline self-start" style={{ letterSpacing: '0.24em' }}>NOCTURNAL LUXURY</Link>

          <div className="relative z-10 stagger">
            <p className="eyebrow mb-5">An Atelier of Nocturnal Luxury</p>
            <h2 className="display-lg !text-[clamp(2.6rem,4.2vw,4.2rem)]">
              Where the architecture of <em className="text-gradient-rose">silence</em> meets the poetry of comfort.
            </h2>
            <div className="mt-8 space-y-3 text-sm text-[#CFCBCA]/80">
              {(aside ?? ['Sophisticated spaces and world-class service', 'One account for every role in the atelier', 'Acoustically engineered rest']).map(t => (
                <p key={t} className="flex items-center gap-3"><Icon name="checkmark" size="sm" className="text-[#b58290] shrink-0" />{t}</p>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-[#CFCBCA]/40">&copy; {new Date().getFullYear()} Nocturnal Luxury</p>
        </aside>

        {/* Form panel */}
        <section className="relative flex items-center justify-center px-4 sm:px-8 py-12 lg:py-16">
          <div className="animate-float absolute top-10 right-6 w-40 h-40 rounded-full blur-3xl bg-[#A0717F]/20 pointer-events-none" />
          <div className="relative w-full max-w-md animate-scale-in">
            <div className="text-center lg:text-left mb-8">
              <p className="eyebrow mb-3">Welcome</p>
              <h1 className="display-lg !text-[clamp(2.4rem,5vw,3.6rem)]">{title}</h1>
              <p className="mt-3 text-[#CFCBCA]/80">{subtitle}</p>
            </div>
            {children}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

export function ErrorList({ errors, bullets = false }) {
  if (!errors.length) return null
  return (
    <div key={errors.join('|')} className="shake mb-6 rounded-xl border border-rose-300/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 flex gap-3" role="alert">
      <Icon name="alert" size="sm" className="mt-0.5 shrink-0" />
      <ul className={`animate-fade-in space-y-1 ${bullets ? 'list-disc list-inside' : ''}`}>
        {errors.map((error, i) => <li key={i}>{error}</li>)}
      </ul>
    </div>
  )
}

export function PasswordField({ id, label, value, onChange, required = true, hint, optionalStar }) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <label htmlFor={id} className="block text-[11px] font-semibold uppercase text-[#CFCBCA]/80 mb-2" style={{ letterSpacing: '0.18em' }}>
        {label}{optionalStar && <span className="text-[#b58290] ml-1">*</span>}
      </label>
      <div className="relative">
        <input type={show ? 'text' : 'password'} id={id} value={value} onChange={onChange}
          className="field !pr-12" placeholder="••••••••" required={required} />
        <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#CFCBCA]/60 hover:text-[#EAD3CD] transition-colors">
          <Icon name={show ? 'eye-off' : 'eye'} size="sm" />
        </button>
      </div>
      {hint && <p className="text-[#b58290] text-xs mt-1.5">{hint}</p>}
    </div>
  )
}

export function Label({ htmlFor, children, star }) {
  return (
    <label htmlFor={htmlFor} className="block text-[11px] font-semibold uppercase text-[#CFCBCA]/80 mb-2" style={{ letterSpacing: '0.18em' }}>
      {children}{star && <span className="text-[#b58290] ml-1">*</span>}
    </label>
  )
}

export function SubmitButton({ submitting, children, className = '' }) {
  return (
    <button type="submit" disabled={submitting}
      className={`btn-rose btn-shine press w-full font-semibold uppercase text-sm py-3.5 px-4 rounded-full flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait ${className}`}
      style={{ letterSpacing: '0.16em' }}>
      {submitting && <span className="spinner" aria-hidden="true" />}
      {children}
    </button>
  )
}
