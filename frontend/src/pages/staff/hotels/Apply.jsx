import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../../components/Layout'
import Icon from '../../../components/Icon'
import Alert from '../../../components/Alert'
import api from '../../../lib/api'
import { Aurora, Label, PageHeader, PageSkeleton } from '../../admin/ui'

// Ports resources/views/staff/hotels/apply.blade.php
export default function StaffHotelsApply() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [hotel, setHotel] = useState(null)
  const [role, setRole] = useState(null)
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get(`/staff/hotels/${id}/apply`)
      .then(res => { setHotel(res.data.hotel); setRole(res.data.role) })
      .catch(err => setError(err.response?.data?.error || 'Unable to load this hotel.'))
      .finally(() => setLoading(false))
  }, [id])

  const submit = async e => {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})
    setError('')
    try {
      await api.post(`/staff/hotels/${id}/apply`, { message })
      navigate('/staff/my-applications')
    } catch (err) {
      if (err.response?.status === 422) setErrors(err.response.data.errors || {})
      else setError(err.response?.data?.error || 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Layout><Aurora /><PageSkeleton rows={2} label="Loading hotel" /></Layout>
  if (error && !hotel) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto py-12 relative z-10">
          <Alert variant="error" dismissible={false}>{error}</Alert>
          <Link to="/staff/hotels" className="link-underline text-[#b58290] hover:text-[#EAD3CD] mt-6 inline-block">Back to Browse Hotels</Link>
        </div>
      </Layout>
    )
  }

  const roleName = role.charAt(0).toUpperCase() + role.slice(1)

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10 max-w-5xl mx-auto">
        <PageHeader eyebrow="Career Application" title={hotel.name} subtitle={<>Applying for position: <strong className="text-[#EAD3CD]">{roleName}</strong></>}>
          <Link to="/staff/hotels" className="press inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-[11px] font-bold uppercase text-[#CFCBCA] hover:text-[#EAD3CD] border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/8 transition" style={{ letterSpacing: '0.2em' }}>
            <Icon name="arrow-left" className="w-4! h-4!" />
            Cancel Process
          </Link>
        </PageHeader>

        {error && <div className="mb-8"><Alert variant="error">{error}</Alert></div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <section className="glass hairline rounded-3xl p-7 animate-fade-up" style={{ '--i': 2 }}>
              <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD] mb-6">Property Profile</h3>
              <div className="space-y-6">
                <div>
                  <Label className="mb-1.5">Region</Label>
                  <p className="text-sm text-[#EAD3CD] flex items-center gap-2">
                    <Icon name="location" className="w-4! h-4! text-[#b58290]" />
                    {hotel.city}, {hotel.country}
                  </p>
                </div>
                <div>
                  <Label className="mb-1.5">Base Remuneration</Label>
                  <p className="font-serif text-3xl font-semibold text-gradient-rose">
                    {hotel.default_hourly_wage ? `$${Number(hotel.default_hourly_wage).toFixed(2)}/hr` : 'Discussed upon hire'}
                  </p>
                </div>
                <div>
                  <Label className="mb-1.5">Volume</Label>
                  <p className="text-sm text-[#EAD3CD]">{hotel.rooms_count} Total Suites</p>
                </div>
              </div>
            </section>

            {hotel.description && (
              <section className="surface-raised rounded-3xl p-6 animate-fade-up" style={{ '--i': 3 }}>
                <Label className="mb-3">About {hotel.name}</Label>
                <p className="text-sm leading-relaxed text-[#CFCBCA]/85">{hotel.description}</p>
              </section>
            )}
          </div>

          <div className="lg:col-span-2">
            <section className="glass-strong hairline rounded-3xl p-7 sm:p-10 animate-fade-up" style={{ '--i': 3 }}>
              <h3 className="divider-ornament font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] mb-9">Letter of Intent</h3>

              <form onSubmit={submit}>
                <div className="mb-8">
                  <label className="block text-[10px] uppercase font-bold text-[#b58290] mb-3" style={{ letterSpacing: '0.22em' }}>Target Role</label>
                  <div className="w-full px-5 py-4 rounded-xl text-sm font-semibold tracking-wide bg-[#1A1515]/35 border border-[#EAD3CD]/10 text-[#CFCBCA]">
                    {roleName} Professional
                  </div>
                  <p className="text-xs text-[#CFCBCA]/60 mt-2">Your application will be locked to this specific staff classification.</p>
                </div>

                <div className="mb-10">
                  <label htmlFor="message" className="block text-[10px] uppercase font-bold text-[#b58290] mb-3" style={{ letterSpacing: '0.22em' }}>
                    Introduction / Cover Message
                  </label>
                  <textarea name="message" id="message" rows={6}
                    value={message} onChange={e => setMessage(e.target.value)}
                    className="field resize-none font-serif text-lg"
                    aria-invalid={errors.message ? 'true' : undefined}
                    placeholder="Express your interest, detail relevant past experience, or outline your availability..." />
                  {errors.message && <p className="shake text-rose-300 text-xs mt-2 font-medium">{errors.message[0]}</p>}
                </div>

                <div className="border-t border-[#EAD3CD]/10 pt-8 flex items-center justify-between gap-4">
                  <p className="text-[10px] uppercase font-bold text-[#CFCBCA]/60 hidden sm:block" style={{ letterSpacing: '0.22em' }}>
                    Awaiting Submission
                  </p>
                  <button type="submit" disabled={submitting}
                    className="btn-rose btn-shine press w-full sm:w-auto px-9 py-4 rounded-xl text-[11px] font-bold uppercase disabled:opacity-60 flex items-center justify-center gap-2" style={{ letterSpacing: '0.2em' }}>
                    {submitting && <span className="spinner" aria-hidden="true" />}
                    {submitting ? 'Submitting…' : 'Submit Cover Letter'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  )
}
