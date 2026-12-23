import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../lib/api'
import Layout from '../../components/Layout'
import Icon from '../../components/Icon'
import { Ambient, PageHeader } from '../guest/ui'

export default function ProfileChangePassword() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ current_password: '', password: '', password_confirmation: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })
  const allErrors = Object.values(errors).flat()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    try {
      await api.post('/profile/password', form)
      navigate('/profile', { state: { success: 'Password changed successfully!' } })
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
      setSaving(false)
    }
  }

  const lbl = 'block eyebrow !text-[0.62rem] !tracking-[0.25em] mb-2.5'
  const inv = (m) => (m ? { 'aria-invalid': 'true' } : {})

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative max-w-2xl mx-auto">
          <PageHeader eyebrow="Security" title={<>Change <span className="text-gradient-rose">Password</span></>}
            actions={<Link to="/profile" className="link-underline text-sm font-semibold text-[#d9b0bb] hover:text-[#EAD3CD] transition-colors">← Back to Profile</Link>} />

          {allErrors.length > 0 && (
            <div className="shake rounded-2xl p-5 mb-8 border border-rose-300/30 bg-rose-500/10 text-[#ff8e8b]" role="alert">
              <h3 className="font-semibold mb-3">Please fix the following errors:</h3>
              <ul className="list-disc list-inside space-y-1">
                {allErrors.map((error, i) => <li key={i}>{error}</li>)}
              </ul>
            </div>
          )}

          {/* Change Password Form */}
          <form onSubmit={handleSubmit} className="animate-fade-up glass-strong hairline rounded-[1.75rem] p-6 sm:p-10" style={{ '--i': 2 }}>
            <div className="flex items-center gap-3 mb-8 text-[#CFCBCA]/75 text-sm">
              <span className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center border border-[#b58290]/35 bg-[#A0717F]/15 text-[#d9b0bb]"><Icon name="shield-check" size="sm" /></span>
              Update your password for security
            </div>

            <div className="mb-6">
              <label htmlFor="current_password" className={lbl}>Current Password</label>
              <input type="password" name="current_password" id="current_password"
                value={form.current_password} onChange={set('current_password')}
                className="field" {...inv(errors.current_password)} required />
              {errors.current_password && <p className="animate-fade-up text-[#ff8e8b] text-sm mt-2">{errors.current_password[0]}</p>}
            </div>

            <div className="mb-6">
              <label htmlFor="password" className={lbl}>New Password</label>
              <input type="password" name="password" id="password"
                value={form.password} onChange={set('password')}
                className="field" {...inv(errors.password)} required />
              {errors.password && <p className="animate-fade-up text-[#ff8e8b] text-sm mt-2">{errors.password[0]}</p>}
            </div>

            <div className="mb-8">
              <label htmlFor="password_confirmation" className={lbl}>Confirm Password</label>
              <input type="password" name="password_confirmation" id="password_confirmation"
                value={form.password_confirmation} onChange={set('password_confirmation')}
                className="field" required />
              {errors.password_confirmation && <p className="animate-fade-up text-[#ff8e8b] text-sm mt-2">{errors.password_confirmation[0]}</p>}
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-4 pt-7 border-t border-[#EAD3CD]/10">
              <Link to="/profile" className="press btn-shine flex-1 text-center px-6 py-3.5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50">
                Cancel
              </Link>
              <button type="submit" disabled={saving}
                className="btn-rose btn-shine press flex-1 px-6 py-3.5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] disabled:opacity-60 flex items-center justify-center gap-2">
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}
