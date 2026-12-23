import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, dashboardPathFor } from '../context/AuthContext'
import Icon from './Icon'

const dropdownItemClass =
  'flex items-center gap-3 px-4 py-3 text-sm transition-all duration-300 text-[#CFCBCA] hover:bg-[#A0717F]/15 hover:text-[#EAD3CD] hover:pl-5'

const mobileLinkClass = 'block py-3 text-sm uppercase text-[#CFCBCA] hover:text-[#EAD3CD] border-b border-[#EAD3CD]/5 transition-colors'
const mobileLinkStyle = { letterSpacing: '0.18em' }

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  // close the mobile menu on navigation
  useEffect(() => { setMobileOpen(false) }, [pathname])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const isStaff = ['cleaner', 'inspector', 'receptionist', 'staff'].includes(user?.role?.slug)
  const active = (p) => pathname === p || pathname.startsWith(p + '/')
  const navLink = (p) => `link-underline text-xs font-medium uppercase transition-colors duration-300 hover:text-[#EAD3CD] ${active(p) ? 'is-active text-[#EAD3CD]' : 'text-[#CFCBCA]'}`

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAD3CD]/10 backdrop-blur-xl" style={{ background: 'linear-gradient(180deg, rgba(42,39,41,0.88), rgba(56,53,55,0.78))', boxShadow: '0 10px 40px -20px rgba(0,0,0,0.6)' }}>
      <span className="absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(181,130,144,0.55), transparent)' }} />
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 flex items-center justify-between h-[72px]" aria-label="Main">
        <Link to="/" className="group flex items-center gap-3 min-w-0">
          <span className="btn-rose w-8 h-8 rounded-full flex items-center justify-center font-serif text-lg font-semibold shrink-0 transition-transform duration-700 group-hover:rotate-[360deg]">N</span>
          <span className="font-serif text-[1.15rem] sm:text-[1.35rem] font-semibold text-[#EAD3CD] truncate transition-colors duration-300 group-hover:text-white" style={{ letterSpacing: '0.22em' }}>
            NOCTURNAL LUXURY
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link to="/guest/hotels" className={navLink('/guest/hotels')} style={{ letterSpacing: '0.16em' }}>Suites</Link>
          {!user ? (
            <>
              <Link to="/login" className={navLink('/login')} style={{ letterSpacing: '0.16em' }}>Login</Link>
              <Link
                to="/register"
                className="btn-rose btn-shine press text-xs font-semibold uppercase rounded-full px-6 py-2.5 ml-2"
                style={{ letterSpacing: '0.14em' }}
              >
                Book Now
              </Link>
            </>
          ) : (
            <div className="relative group">
              <button
                className="flex items-center gap-2.5 text-xs font-medium uppercase text-[#CFCBCA] group-hover:text-[#EAD3CD] transition-colors duration-300 py-2"
                style={{ letterSpacing: '0.16em' }}
                aria-haspopup="menu"
              >
                <span className="btn-rose w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold">
                  {(user.name ?? '?').trim().charAt(0).toUpperCase()}
                </span>
                Account
                <Icon name="chevron-down" size="sm" className="transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180" style={{ color: 'currentColor' }} />
              </button>

              <div className="absolute right-0 top-full pt-3 w-56 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 transition-all duration-300 z-50">
                <div className="glass-strong rounded-2xl overflow-hidden">
                  <div className="px-4 py-3.5 border-b border-[#EAD3CD]/10 bg-[#A0717F]/10">
                    <p className="font-serif text-lg font-semibold truncate text-[#EAD3CD] leading-tight">{user.name}</p>
                    <p className="text-[10px] uppercase truncate mt-0.5 text-[#b58290]" style={{ letterSpacing: '0.2em' }}>{user.role?.title ?? 'User'}</p>
                  </div>

                  <Link to="/profile" className={dropdownItemClass}>
                    <Icon name="user" size="sm" style={{ color: '#b58290' }} />
                    Profile
                  </Link>

                  <Link to={dashboardPathFor(user)} className={dropdownItemClass}>
                    <Icon name="home" size="sm" style={{ color: '#b58290' }} />
                    Dashboard
                  </Link>

                  {isStaff && (
                    <>
                      <Link to="/staff/hotels" className={dropdownItemClass}>
                        <Icon name="building" size="sm" style={{ color: '#b58290' }} />
                        Browse Jobs
                      </Link>
                      <Link to="/staff/my-applications" className={dropdownItemClass}>
                        <Icon name="file" size="sm" style={{ color: '#b58290' }} />
                        My Applications
                      </Link>
                    </>
                  )}

                  <Link to="/guest/bookings" className={dropdownItemClass}>
                    <Icon name="calendar" size="sm" style={{ color: '#b58290' }} />
                    My Bookings
                  </Link>

                  <Link to="/guest/reviews" className={dropdownItemClass}>
                    <Icon name="star" size="sm" style={{ color: '#b58290' }} />
                    My Reviews
                  </Link>

                  <div className="border-t border-[#EAD3CD]/10">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 text-left px-4 py-3 text-sm transition-all duration-300 font-medium text-[#d9a9b5] hover:bg-[#A0717F]/15 hover:pl-5"
                    >
                      <Icon name="logout" size="sm" style={{ color: 'currentColor' }} />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 -mr-2 text-[#EAD3CD] press"
          onClick={() => setMobileOpen(o => !o)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          <Icon name={mobileOpen ? 'close' : 'menu'} size="md" className="transition-transform duration-300" style={{ transform: mobileOpen ? 'rotate(90deg)' : 'none' }} />
        </button>
      </nav>

      {/* Mobile Menu (grid-rows trick = smooth height animation) */}
      <div
        className="md:hidden grid transition-[grid-template-rows] duration-500 ease-out"
        style={{ gridTemplateRows: mobileOpen ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden min-h-0">
          <div className={`px-4 pb-6 pt-2 transition-opacity duration-500 ${mobileOpen ? 'opacity-100' : 'opacity-0'}`} inert={!mobileOpen}>
            <Link to="/guest/hotels" className={mobileLinkClass} style={mobileLinkStyle}>Suites</Link>
            <a href="#" className={mobileLinkClass} style={mobileLinkStyle}>Dining</a>
            <a href="#" className={mobileLinkClass} style={mobileLinkStyle}>Wellness</a>
            <a href="#" className={mobileLinkClass} style={mobileLinkStyle}>Concierge</a>
            {!user ? (
              <>
                <Link to="/login" className={mobileLinkClass} style={mobileLinkStyle}>Login</Link>
                <Link
                  to="/register"
                  className="btn-rose btn-shine press inline-block text-xs font-semibold uppercase rounded-full px-7 py-3 mt-4"
                  style={{ letterSpacing: '0.14em' }}
                >
                  Book Now
                </Link>
              </>
            ) : (
              <>
                <Link to={dashboardPathFor(user)} className={mobileLinkClass} style={mobileLinkStyle}>Dashboard</Link>
                <Link to="/profile" className={mobileLinkClass} style={mobileLinkStyle}>Profile</Link>
                {isStaff && (
                  <>
                    <Link to="/staff/hotels" className={mobileLinkClass} style={mobileLinkStyle}>Browse Jobs</Link>
                    <Link to="/staff/my-applications" className={mobileLinkClass} style={mobileLinkStyle}>My Applications</Link>
                  </>
                )}
                <Link to="/guest/bookings" className={mobileLinkClass} style={mobileLinkStyle}>My Bookings</Link>
                <Link to="/guest/reviews" className={mobileLinkClass} style={mobileLinkStyle}>My Reviews</Link>
                <button type="button" onClick={handleLogout} className={`${mobileLinkClass} w-full text-left font-medium !text-[#d9a9b5]`} style={mobileLinkStyle}>
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
