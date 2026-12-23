import { useState } from 'react'
import { Link } from 'react-router-dom'

const columns = [
  { title: 'Explore', links: [['Suites & Ateliers', '/guest/hotels'], ['Dining', '#'], ['Wellness', '#'], ['Concierge', '#']] },
  { title: 'Your Stay', links: [['Sign In', '/login'], ['Create Account', '/register'], ['My Bookings', '/guest/bookings'], ['My Reviews', '/guest/reviews']] },
  { title: 'Atelier', links: [['Atelier Journal', '#'], ['Careers', '/staff/hotels'], ['Privacy Policy', '#'], ['Terms', '#']] },
]

const linkClass = 'link-underline text-sm text-[#CFCBCA]/60 hover:text-[#EAD3CD] transition-colors duration-300'

const FooterLink = ({ to, children }) =>
  to.startsWith('/') ? <Link to={to} className={linkClass}>{children}</Link> : <a href={to} className={linkClass}>{children}</a>

export default function Footer() {
  const [joined, setJoined] = useState(false)

  return (
    <footer className="relative overflow-hidden border-t border-[#EAD3CD]/10" style={{ background: 'linear-gradient(180deg, #2f2c2e 0%, #1f1a1c 100%)' }}>
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[300px] rounded-full bg-[#A0717F]/15 blur-3xl" />
      <span className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(217,169,181,0.7), transparent)' }} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 pt-16 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-14">
          {/* Brand + newsletter */}
          <div className="lg:col-span-5">
            <h2 className="font-serif text-3xl font-semibold text-gradient-rose" style={{ letterSpacing: '0.22em' }}>
              NOCTURNAL LUXURY
            </h2>
            <p className="mt-4 text-sm leading-relaxed max-w-md text-[#CFCBCA]/60">
              A global collection of luxury ateliers dedicated to the art of refined living and the preservation of quiet moments.
            </p>

            <p className="eyebrow mt-8 mb-3">Stay Informed</p>
            {joined ? (
              <p className="animate-fade-up text-sm text-[#EAD3CD] max-w-sm">Thank you. You will hear from the atelier soon.</p>
            ) : (
              <form className="flex w-full max-w-sm" onSubmit={(e) => { e.preventDefault(); setJoined(true) }}>
                <input
                  type="email"
                  required
                  aria-label="Email address"
                  placeholder="EMAIL ADDRESS"
                  className="field !rounded-r-none !rounded-l-full text-xs tracking-wider uppercase !border-r-0 !px-5 min-w-0"
                  style={{ letterSpacing: '0.1em' }}
                />
                <button type="submit" className="btn-rose btn-shine press text-xs font-semibold tracking-wider uppercase rounded-r-full px-6 py-3 shrink-0">
                  JOIN
                </button>
              </form>
            )}
          </div>

          {/* Link columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {columns.map(col => (
              <div key={col.title}>
                <p className="eyebrow mb-5">{col.title}</p>
                <ul className="space-y-3">
                  {col.links.map(([label, to]) => (
                    <li key={label}><FooterLink to={to}>{label}</FooterLink></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-[#EAD3CD]/10 text-center md:text-left">
          <p className="text-xs text-[#CFCBCA]/40">
            &copy; {new Date().getFullYear()} Nocturnal Luxury. An Atelier of Refined Hospitality.
          </p>
          <p className="font-serif italic text-base text-[#b58290]/80">Where the architecture of silence meets the poetry of comfort.</p>
        </div>
      </div>
    </footer>
  )
}
