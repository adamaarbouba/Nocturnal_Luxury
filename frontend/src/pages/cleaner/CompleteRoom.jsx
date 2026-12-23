import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Alert from '../../components/Alert'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import { Aurora, BackLink, PageSkeleton, Pill } from '../admin/ui'

const fmt = d => new Date(d).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })

// Ports resources/views/cleaner/complete-room.blade.php
export default function CleanerCompleteRoom() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [room, setRoom] = useState(null)
  const [history, setHistory] = useState([])
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get(`/cleaner/rooms/${id}/complete`)
      .then(res => { setRoom(res.data.room); setHistory(res.data.cleaningHistory) })
      .catch(err => setError(err.response?.data?.error || 'Unable to load this room.'))
      .finally(() => setLoading(false))
  }, [id])

  const submit = async action => {
    setSubmitting(true)
    setError('')
    setFieldError('')
    try {
      await api.post(`/cleaner/rooms/${id}/complete`, { action, notes })
      navigate('/cleaner/dashboard')
    } catch (err) {
      if (err.response?.status === 422) setFieldError(err.response.data.errors?.notes?.[0] || '')
      else setError(err.response?.data?.error || 'Something went wrong.')
      setSubmitting(false)
    }
  }

  if (loading) return <Layout><Aurora /><PageSkeleton rows={2} label="Loading room" /></Layout>
  if (error && !room) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto py-12 relative z-10">
          <Alert variant="error" dismissible={false}>{error}</Alert>
          <Link to="/cleaner/dashboard" className="link-underline text-[#b58290] hover:text-[#EAD3CD] mt-6 inline-block">Back to Dashboard</Link>
        </div>
      </Layout>
    )
  }

  const outcomes = [
    { key: 'finished', tone: 'emerald', icon: 'check-circle', title: 'Finished Cleaning', text: 'Room moves to Inspection for Inspector review' },
    { key: 're-clean', tone: 'amber', icon: 'sparkles', title: 'For Cleaning Again', text: 'Room stays in Cleaning. Your notes are left as a remark.' },
  ]

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10 max-w-4xl mx-auto">
        <Breadcrumbs links={[{ label: 'Cleaner Dashboard', url: '/cleaner/dashboard' }, { label: `Room ${room.room_number}`, url: '#' }]} />
        <BackLink to="/cleaner/dashboard">Back to Dashboard</BackLink>

        {error && <div className="mb-6"><Alert variant="error">{error}</Alert></div>}

        <div className="glass-strong hairline rounded-3xl p-7 sm:p-12 animate-fade-up relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#A0717F]/15 blur-3xl" />
          <div className="relative flex flex-col sm:flex-row sm:items-start justify-between gap-5 mb-10">
            <div>
              <p className="eyebrow mb-3">Cleaning Completion</p>
              <h2 className="display-md" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)' }}>Room {room.room_number} - Cleaning Completion</h2>
              <p className="text-[#CFCBCA]/75 mt-3">Room Type: {room.room_type} | Capacity: {room.capacity} guests</p>
            </div>
            <Pill tone="pending" pulse>Cleaning</Pill>
          </div>

          {history.length > 0 && (
            <div className="relative mb-10 rounded-2xl p-5 bg-[#1A1515]/35 border border-[#EAD3CD]/10">
              <h3 className="font-serif text-xl font-semibold text-[#EAD3CD] mb-4">Previous History</h3>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {history.map(log => (
                  <div key={log.id}
                    className={`${log.type === 'inspection' ? 'bg-rose-500/10 border border-rose-300/35' : 'bg-[#EAD3CD]/5 border border-[#EAD3CD]/10'} rounded-xl p-4 text-sm`}>
                    <div className="flex flex-wrap justify-between items-start gap-2 mb-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#EAD3CD]">{log.user.name}</span>
                        {log.type === 'inspection' && <Pill tone="rejected">Inspector Feedback</Pill>}
                      </div>
                      <span className="text-xs text-[#CFCBCA]/70">{fmt(log.created_at)}</span>
                    </div>
                    {log.action && (
                      <p className="text-xs text-[#CFCBCA] mb-1">
                        <strong>Action:</strong>{' '}
                        {log.action === 'finished' ? (
                          <span className="text-emerald-300">✓ Finished Cleaning</span>
                        ) : log.action === 're-clean' ? (
                          <span className="text-amber-300">⟳ Marked for Re-cleaning</span>
                        ) : null}
                      </p>
                    )}
                    {log.notes ? (
                      <p className="text-[#EAD3CD] mt-1"><strong>Notes:</strong> {log.notes}</p>
                    ) : (
                      <p className="text-[#CFCBCA]/70 italic">No notes provided</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={e => e.preventDefault()} className="relative space-y-8">
            <div>
              <label htmlFor="notes" className="block font-serif text-2xl font-semibold text-[#EAD3CD] mb-2">
                Cleaning Notes
              </label>
              <p className="text-xs text-[#CFCBCA]/70 mb-4">
                Add any notes about the cleaning. These will be visible to the Inspector and Receptionist.
              </p>
              <textarea id="notes" name="notes" rows={5} value={notes} onChange={e => setNotes(e.target.value)}
                placeholder="e.g., Minor stain on carpet, requested maintenance attention. Or: All good, room is clean and ready."
                aria-invalid={fieldError ? 'true' : undefined}
                className="field" />
              {fieldError && <p className="shake text-rose-300 text-sm mt-2">{fieldError}</p>}
            </div>

            <div className="flex items-center gap-3 rounded-2xl px-5 py-4 bg-[#A0717F]/10 border border-[#A0717F]/30">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-glow-pulse" />
              <p className="text-sm text-[#EAD3CD]"><strong>Current Status:</strong> Cleaning</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {outcomes.map(o => (
                <div key={o.key} className={`rounded-2xl p-5 border ${o.tone === 'emerald' ? 'bg-emerald-400/5 border-emerald-300/25' : 'bg-amber-400/5 border-amber-300/25'}`}>
                  <p className={`font-semibold flex items-center gap-2 mb-1 ${o.tone === 'emerald' ? 'text-emerald-300' : 'text-amber-300'}`}><Icon name={o.icon} className="w-4! h-4!" />{o.title}</p>
                  <p className="text-xs text-[#CFCBCA]/80 mb-4 leading-relaxed">{o.text}</p>
                  <button type="button" disabled={submitting} onClick={() => submit(o.key)}
                    className={`press btn-shine w-full font-semibold px-5 py-3.5 rounded-xl transition disabled:opacity-60 flex items-center justify-center gap-2 text-white ${o.tone === 'emerald' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_12px_30px_-12px_rgba(16,185,129,0.7)]' : 'bg-amber-600 hover:bg-amber-500 shadow-[0_12px_30px_-12px_rgba(245,158,11,0.7)]'}`}>
                    {submitting && <span className="spinner" aria-hidden="true" />}
                    {o.key === 'finished' ? '✓ Finished Cleaning' : '⟳ For Cleaning Again'}
                  </button>
                </div>
              ))}
            </div>

            <Link to="/cleaner/dashboard"
              className="press block w-full text-center px-6 py-3.5 rounded-xl text-sm font-semibold text-[#CFCBCA] hover:text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 transition">
              Cancel
            </Link>
          </form>
        </div>
      </div>
    </Layout>
  )
}
