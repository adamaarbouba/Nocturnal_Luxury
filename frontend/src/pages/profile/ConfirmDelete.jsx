import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import Layout from '../../components/Layout'
import Icon from '../../components/Icon'
import { Ambient, PageHeader } from '../guest/ui'

export default function ProfileConfirmDelete() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [deleting, setDeleting] = useState(false)

  const allErrors = Object.values(errors).flat()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setDeleting(true)
    try {
      await api.delete('/profile', { data: { password } })
      // Session is invalidated server-side; full reload resets auth state.
      window.location.assign('/login')
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
      setDeleting(false)
    }
  }

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative max-w-2xl mx-auto">
          <PageHeader eyebrow="Danger zone" title={<>Delete <span className="text-gradient-rose">Account</span></>}
            subtitle="Permanently delete your account and all associated data"
            actions={<Link to="/profile" className="link-underline text-sm font-semibold text-[#d9b0bb] hover:text-[#EAD3CD] transition-colors">← Back to Profile</Link>} />

          {/* Warning Card */}
          <div className="animate-fade-up relative overflow-hidden rounded-[1.75rem] p-6 sm:p-8 mb-6 border border-rose-300/30" style={{ '--i': 2, background: 'linear-gradient(145deg, rgba(255,142,139,0.12), rgba(26,21,21,0.5))' }}>
            <div className="flex items-start gap-4">
              <span className="animate-glow-pulse w-12 h-12 shrink-0 rounded-full flex items-center justify-center border border-rose-300/40 bg-rose-500/10 text-[#ff8e8b]"><Icon name="alert" size="sm" /></span>
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#ff8e8b] mb-2">Warning</h3>
                <p className="text-[#CFCBCA] text-sm mb-4">
                  Deleting your account is permanent and cannot be undone. This action will:
                </p>
                <ul className="list-disc list-inside text-[#CFCBCA] text-sm space-y-2">
                  <li>Remove your profile and personal information</li>
                  <li>Cancel any active bookings</li>
                  <li>Remove you from all associated hotels and roles</li>
                  <li>Delete all your reviews and preferences</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Confirmation Form */}
          <div className="animate-fade-up glass-strong hairline rounded-[1.75rem] p-6 sm:p-9" style={{ '--i': 3 }}>
            <h3 className="display-md !text-3xl mb-6">Confirm Account Deletion</h3>

            {allErrors.length > 0 && (
              <div className="shake rounded-2xl p-4 mb-6 border border-rose-300/30 bg-rose-500/10 text-[#ff8e8b]" role="alert">
                <ul className="list-disc list-inside">
                  {allErrors.map((error, i) => <li key={i}>{error}</li>)}
                </ul>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <label htmlFor="password" className="block eyebrow !text-[0.62rem] !tracking-[0.25em] mb-2.5">
                  Enter Your Password to Confirm
                </label>
                <input type="password" id="password" name="password" value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="field" {...(errors.password ? { 'aria-invalid': 'true' } : {})}
                  placeholder="••••••••" required />
                {errors.password && <p className="animate-fade-up text-[#ff8e8b] text-sm mt-2">{errors.password[0]}</p>}
              </div>

              <div className="mb-8">
                <label className="flex items-center cursor-pointer">
                  <input type="checkbox" name="confirm" value="1" required checked={confirm}
                    onChange={e => setConfirm(e.target.checked)}
                    className="w-5 h-5 rounded shrink-0" style={{ accentColor: '#A0717F' }} />
                  <span className="ml-3 text-sm text-[#CFCBCA]">
                    I understand this action is permanent and cannot be reversed
                  </span>
                </label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-4">
                <Link to="/profile"
                  className="press btn-shine flex-1 text-center px-6 py-3.5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50">
                  Cancel
                </Link>
                <button type="submit" disabled={deleting}
                  className="press flex-1 text-white text-[11px] font-bold uppercase tracking-[0.2em] px-6 py-3.5 rounded-full bg-[#b04441] hover:bg-[#c9524e] hover:shadow-[0_10px_30px_-10px_rgba(176,68,65,0.8)] disabled:opacity-60">
                  Delete Account
                </button>
              </div>
            </form>
          </div>

          {/* Info Box */}
          <div className="animate-fade-up mt-6 glass rounded-2xl p-5" style={{ '--i': 4 }}>
            <p className="text-sm text-[#CFCBCA]">
              <strong className="text-[#EAD3CD]">Need help?</strong> If you're having issues or want to request your data before deletion, please
              contact our support team.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  )
}
