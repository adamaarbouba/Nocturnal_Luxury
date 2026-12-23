import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../lib/api'
import Layout from '../../components/Layout'
import { Ambient, PageHeader } from '../guest/ui'

export default function ProfileEdit() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/profile')
      .then(res => setForm({
        name: res.data.user.name ?? '',
        email: res.data.user.email ?? '',
        phone: res.data.user.phone ?? '',
      }))
      .catch(() => {})
  }, [])

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })
  const allErrors = Object.values(errors).flat()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    try {
      await api.patch('/profile', form)
      navigate('/profile', { state: { success: 'Profile updated successfully!' } })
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
          <PageHeader eyebrow="Your Profile" title={<>Edit <span className="text-gradient-rose">Profile</span></>}
            actions={<Link to="/profile" className="link-underline text-sm font-semibold text-[#d9b0bb] hover:text-[#EAD3CD] transition-colors">← Back to Profile</Link>} />

          {allErrors.length > 0 && (
            <div className="shake rounded-2xl p-5 mb-8 border border-rose-300/30 bg-rose-500/10 text-[#ff8e8b]" role="alert">
              <h3 className="font-semibold mb-3">Please fix the following errors:</h3>
              <ul className="list-disc list-inside space-y-1">
                {allErrors.map((error, i) => <li key={i}>{error}</li>)}
              </ul>
            </div>
          )}

          {/* Edit Form */}
          <form onSubmit={handleSubmit} className="animate-fade-up glass-strong hairline rounded-[1.75rem] p-6 sm:p-10" style={{ '--i': 2 }}>
            <div className="mb-6">
              <label htmlFor="name" className={lbl}>Full Name</label>
              <input type="text" name="name" id="name" value={form.name} onChange={set('name')} className="field" {...inv(errors.name)} required />
              {errors.name && <p className="animate-fade-up text-[#ff8e8b] text-sm mt-2">{errors.name[0]}</p>}
            </div>

            <div className="mb-6">
              <label htmlFor="email" className={lbl}>Email Address</label>
              <input type="email" name="email" id="email" value={form.email} onChange={set('email')} className="field" {...inv(errors.email)} required />
              {errors.email && <p className="animate-fade-up text-[#ff8e8b] text-sm mt-2">{errors.email[0]}</p>}
            </div>

            <div className="mb-8">
              <label htmlFor="phone" className={lbl}>Phone Number</label>
              <input type="text" name="phone" id="phone" value={form.phone} onChange={set('phone')} className="field" />
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-4 pt-7 border-t border-[#EAD3CD]/10">
              <Link to="/profile" className="press btn-shine flex-1 text-center px-6 py-3.5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50">
                Cancel
              </Link>
              <button type="submit" disabled={saving}
                className="btn-rose btn-shine press flex-1 px-6 py-3.5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] disabled:opacity-60 flex items-center justify-center gap-2">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}
