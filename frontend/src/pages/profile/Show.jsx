import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import api from '../../lib/api'
import Layout from '../../components/Layout'
import Icon from '../../components/Icon'
import { dashboardPathFor } from '../../context/AuthContext'
import { Ambient, PageHeader, Avatar, CtaLink } from '../guest/ui'

const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthLong = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function formatDate(dateString, months) {
  if (!dateString) return '-'
  const d = new Date(dateString)
  return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()}`
}

export default function ProfileShow() {
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({ bookings: 0, reviews: 0 })
  const [success, setSuccess] = useState(location.state?.success ?? null)
  const [modalOpen, setModalOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState([])
  const [passwordError, setPasswordError] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    api.get('/profile')
      .then(res => {
        setUser(res.data.user)
        setStats(res.data.stats)
      })
      .catch(() => {})
  }, [])

  const handleDelete = async (e) => {
    e.preventDefault()
    setErrors([])
    setPasswordError(null)
    setDeleting(true)
    try {
      await api.delete('/profile', { data: { password } })
      // Session is invalidated server-side; full reload resets auth state.
      window.location.assign('/login')
    } catch (err) {
      const errs = err.response?.data?.errors ?? {}
      setErrors(Object.values(errs).flat())
      setPasswordError(errs.password?.[0] ?? null)
      setDeleting(false)
    }
  }

  if (!user) {
    return (
      <Layout>
        <div role="status" aria-label="Loading" className="max-w-4xl mx-auto">
          <div className="skeleton h-3 w-28 mb-5" />
          <div className="skeleton h-14 w-2/3 mb-10" />
          <div className="glass rounded-[1.75rem] p-8 flex gap-6 items-center mb-8">
            <div className="skeleton w-28 h-28 !rounded-full shrink-0" />
            <div className="flex-1 space-y-3"><div className="skeleton h-7 w-1/2" /><div className="skeleton h-4 w-2/3" /><div className="skeleton h-3 w-1/3" /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6"><div className="skeleton h-28" /><div className="skeleton h-28" /><div className="skeleton h-28" /></div>
          <span className="sr-only">Loading…</span>
        </div>
      </Layout>
    )
  }

  const isAdmin = user.role?.slug === 'admin'
  const info = [
    ['Full Name', user.name, 'user'],
    ['Email Address', user.email, 'mail'],
    ['Phone Number', user.phone ?? '-', 'phone'],
    ['Member Since', formatDate(user.created_at, monthLong), 'calendar'],
  ]
  const actions = [
    ['/profile/edit', 'Edit Profile', 'Update your name, email, and phone', 'user', false],
    ['/profile/password', 'Change Password', 'Update your password for security', 'lock', false],
  ]

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative max-w-4xl mx-auto">
          <PageHeader eyebrow="Your Profile" title={<>Account <span className="text-gradient-rose">Settings</span></>}
            actions={<CtaLink to={dashboardPathFor(user)} variant="ghost" icon="arrow-left">Back to Dashboard</CtaLink>} />

          {success && (
            <div className="animate-fade-up relative overflow-hidden rounded-2xl p-4 pl-6 mb-8 border border-emerald-300/30 bg-emerald-400/10 text-emerald-200 flex items-center gap-3" role="status">
              <span className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-300" />
              <p className="font-semibold">✓ {success}</p>
            </div>
          )}

          {/* Profile Card */}
          <div className="animate-fade-up glass-strong hairline relative overflow-hidden rounded-[2rem] p-6 sm:p-10 mb-8" style={{ '--i': 2 }}>
            <div aria-hidden="true" className="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, rgba(160,113,127,0.4), transparent 70%)' }} />
            {/* User Avatar Section */}
            <div className="relative flex flex-col sm:flex-row items-center sm:items-center gap-6 sm:gap-8 mb-9 pb-9 text-center sm:text-left border-b border-[#EAD3CD]/10">
              <Avatar name={user.name} />
              <div className="min-w-0">
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#EAD3CD] leading-tight break-words">{user.name}</h3>
                <p className="text-[#CFCBCA] break-all">{user.email}</p>
                <p className="text-sm text-[#CFCBCA]/80 mt-3">
                  <strong className="eyebrow !text-[0.62rem] !tracking-[0.25em]">{user.role?.slug ? user.role.slug.charAt(0).toUpperCase() + user.role.slug.slice(1) : ''}</strong> Account • Member since{' '}
                  {formatDate(user.created_at, monthShort)}
                </p>
              </div>
            </div>

            {/* Profile Information Grid */}
            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-5 mb-2">
              {info.map(([label, value, icon], i) => (
                <div key={label} className="animate-fade-up rounded-2xl p-4 bg-[#1A1515]/35 border border-[#EAD3CD]/10" style={{ '--i': i + 3 }}>
                  <label className="flex items-center gap-2 eyebrow !text-[0.6rem] !tracking-[0.25em] mb-2"><Icon name={icon} size="xs" />{label}</label>
                  <p className="text-lg text-[#EAD3CD] break-words">{value}</p>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            {isAdmin && (
              <div className="relative pt-7 mt-7 flex flex-col sm:flex-row gap-4 border-t border-[#EAD3CD]/10">
                <CtaLink to="/profile/edit">Edit Profile</CtaLink>
                <CtaLink to="/profile/password" variant="ghost">Change Password</CtaLink>
              </div>
            )}
          </div>

          {/* Account Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-8">
            {[['Total Bookings', stats.bookings], ['Reviews Written', stats.reviews]].map(([label, v], i) => (
              <div key={label} className="animate-fade-up glass hairline hover-lift card-glow rounded-[1.5rem] p-6 text-center" style={{ '--i': i + 5 }}>
                <p className="eyebrow !text-[0.6rem] mb-3">{label}</p>
                <p className="font-serif text-6xl font-medium text-[#EAD3CD] leading-none">{v}</p>
              </div>
            ))}
            <div className="animate-fade-up glass hairline hover-lift card-glow rounded-[1.5rem] p-6 text-center" style={{ '--i': 7 }}>
              <p className="eyebrow !text-[0.6rem] mb-4">Account Status</p>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold bg-emerald-400/10 text-emerald-300 border border-emerald-300/30">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-glow-pulse" />Active
              </span>
            </div>
          </div>

          {/* Account Actions */}
          {!isAdmin && (
            <div className="animate-fade-up glass hairline rounded-[1.75rem] p-6 sm:p-8" style={{ '--i': 8 }}>
              <h3 className="display-md mb-6">Account Actions</h3>
              <div className="space-y-3">
                {actions.map(([to, title, text, icon]) => (
                  <Link key={to} to={to} className="group flex items-center gap-4 p-4 rounded-2xl bg-[#1A1515]/30 border border-[#EAD3CD]/10 hover:border-[#b58290]/50 hover:bg-[#A0717F]/10 transition-all duration-300">
                    <span className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center border border-[#b58290]/35 bg-[#A0717F]/15 text-[#d9b0bb]"><Icon name={icon} size="sm" /></span>
                    <span className="flex-1 min-w-0">
                      <h4 className="font-semibold text-[#EAD3CD]">{title}</h4>
                      <p className="text-sm text-[#CFCBCA]/75">{text}</p>
                    </span>
                    <Icon name="arrow-right" size="sm" className="text-[#b58290] transition-transform duration-300 group-hover:translate-x-1.5" />
                  </Link>
                ))}
                <button type="button" onClick={() => setModalOpen(true)}
                  className="group w-full text-left flex items-center gap-4 p-4 rounded-2xl bg-[#1A1515]/30 border border-[#EAD3CD]/10 hover:border-rose-300/50 hover:bg-rose-500/10 transition-all duration-300">
                  <span className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center border border-rose-300/35 bg-rose-500/10 text-[#ff8e8b]"><Icon name="alert" size="sm" /></span>
                  <span className="flex-1 min-w-0">
                    <h4 className="font-semibold text-[#ff8e8b]">Delete Account</h4>
                    <p className="text-sm text-[#CFCBCA]/75">Permanently delete your account</p>
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Delete Account Modal */}
        {modalOpen && (
          <div className="animate-fade-in fixed inset-0 flex items-center justify-center z-50 bg-[#1A1515]/70 backdrop-blur-md px-4"
            onClick={() => setModalOpen(false)}>
            <div className="animate-scale-in glass-strong hairline rounded-[1.75rem] p-7 sm:p-9 max-w-sm w-full" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
              <span className="w-12 h-12 mb-4 rounded-full flex items-center justify-center border border-rose-300/40 bg-rose-500/10 text-[#ff8e8b]"><Icon name="alert" size="sm" /></span>
              <h3 className="display-md !text-3xl mb-2">Delete Account</h3>
              <span className="text-sm font-semibold text-[#ff8e8b]">This action cannot be reverted</span>

              {errors.length > 0 && (
                <div className="shake border rounded-xl p-4 mb-4 mt-4 border-rose-300/30 bg-rose-500/10 text-[#ff8e8b]">
                  <ul className="list-disc list-inside text-sm">
                    {errors.map((error, i) => <li key={i}>{error}</li>)}
                  </ul>
                </div>
              )}

              <form onSubmit={handleDelete}>
                <div className="mb-6 mt-6">
                  <input type="password" name="password" value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="field" {...(passwordError ? { 'aria-invalid': 'true' } : {})}
                    placeholder="Enter password" required />
                  {passwordError && <p className="text-[#ff8e8b] text-sm mt-2">{passwordError}</p>}
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setModalOpen(false)}
                    className="press flex-1 font-semibold px-4 py-3 rounded-full text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10">
                    Cancel
                  </button>
                  <button type="submit" disabled={deleting}
                    className="press flex-1 text-white font-semibold px-4 py-3 rounded-full bg-[#b04441] hover:bg-[#c9524e] hover:shadow-[0_10px_30px_-10px_rgba(176,68,65,0.8)]">
                    Delete
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
