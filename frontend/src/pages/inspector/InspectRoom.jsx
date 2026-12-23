import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import Alert from '../../components/Alert'
import api from '../../lib/api'
import { Aurora, Label, PageHeader, PageSkeleton, Pill } from '../admin/ui'

const fmtShort = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
const fmtDateTime = d => new Date(d).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })

// Ports resources/views/inspector/inspect-room.blade.php
export default function InspectorInspectRoom() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [room, setRoom] = useState(null)
  const [cleaningHistory, setCleaningHistory] = useState([])
  const [inspectionHistory, setInspectionHistory] = useState([])
  const [action, setAction] = useState('')
  const [severity, setSeverity] = useState('minor')
  const [priority, setPriority] = useState('normal')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get(`/inspector/rooms/${id}/inspect`)
      .then(res => {
        setRoom(res.data.room)
        setCleaningHistory(res.data.cleaningHistory)
        setInspectionHistory(res.data.inspectionHistory)
      })
      .catch(err => setError(err.response?.data?.error || 'Unable to load this room.'))
      .finally(() => setLoading(false))
  }, [id])

  const submit = async e => {
    e.preventDefault()
    if (!action) return
    setSubmitting(true)
    setError('')
    try {
      await api.post(`/inspector/rooms/${id}/inspect`, {
        action,
        notes,
        severity: action === 'rejected' ? severity : undefined,
        priority: action === 'maintenance' ? priority : undefined,
      })
      navigate('/inspector/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong.')
      setSubmitting(false)
    }
  }

  if (loading) return <Layout><Aurora /><PageSkeleton rows={3} label="Loading room" /></Layout>
  if (error && !room) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto py-12 relative z-10">
          <Alert variant="error" dismissible={false}>{error}</Alert>
          <Link to="/inspector/dashboard" className="link-underline text-[#b58290] hover:text-[#EAD3CD] mt-6 inline-block">Back to Dashboard</Link>
        </div>
      </Layout>
    )
  }

  const options = [
    { value: 'approved', icon: 'checkmark', label: 'Approve', tone: 'emerald', ring: 'border-emerald-300/70 bg-emerald-400/10 shadow-[0_18px_40px_-18px_rgba(52,211,153,0.6)]', text: 'text-emerald-300' },
    { value: 'rejected', icon: 'close', label: 'Reject', tone: 'rose', ring: 'border-rose-300/70 bg-rose-500/10 shadow-[0_18px_40px_-18px_rgba(251,113,133,0.6)]', text: 'text-rose-300' },
    { value: 'maintenance', icon: 'settings', label: 'Maintenance', tone: 'amber', ring: 'border-amber-300/70 bg-amber-400/10 shadow-[0_18px_40px_-18px_rgba(251,191,36,0.6)]', text: 'text-amber-300' },
  ]

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10 max-w-5xl mx-auto">
        <Breadcrumbs links={[
          { label: 'Inspector Dashboard', url: '/inspector/dashboard' },
          { label: `Inspection: Room ${room.room_number}`, url: '#' },
        ]} />

        <PageHeader eyebrow={room.hotel.name} title="Quality Inspection" />

        {error && <div className="mb-8"><Alert variant="error">{error}</Alert></div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="glass hairline rounded-3xl overflow-hidden animate-fade-up" style={{ '--i': 1 }}>
              <div className="px-7 sm:px-9 py-6 border-b border-[#EAD3CD]/10 bg-[#1A1515]/30">
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD]">Room {room.room_number} Dossier</h3>
              </div>
              <div className="p-7 sm:p-9 grid grid-cols-2 gap-6">
                <div>
                  <Label className="mb-1.5">Classification</Label>
                  <p className="font-serif text-2xl font-semibold text-[#EAD3CD] capitalize">{room.room_type}</p>
                </div>
                <div>
                  <Label className="mb-1.5">Capacity</Label>
                  <p className="font-serif text-2xl font-semibold text-[#EAD3CD]">{room.capacity} Guests</p>
                </div>
              </div>
            </section>

            <section className="glass-strong hairline rounded-3xl overflow-hidden animate-fade-up" style={{ '--i': 2 }}>
              <div className="px-7 sm:px-9 py-6 border-b border-[#EAD3CD]/10 bg-[#1A1515]/30">
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD]">Final Adjudication</h3>
              </div>
              <div className="p-7 sm:p-9">
                <form onSubmit={submit} className="space-y-9">
                  <fieldset>
                    <legend className="block font-serif text-xl font-semibold text-[#EAD3CD] mb-4">Inspection Result</legend>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {options.map(opt => {
                        const on = action === opt.value
                        return (
                          <label key={opt.value} className="relative cursor-pointer group block">
                            <input type="radio" name="action" value={opt.value} checked={on}
                              onChange={() => setAction(opt.value)} className="peer sr-only" required />
                            <div className={`press relative p-5 rounded-2xl border text-center transition-all duration-300 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-[#b58290] peer-focus-visible:outline-offset-2 ${
                              on ? `${opt.ring} scale-[1.03]` : 'border-[#EAD3CD]/12 bg-[#1A1515]/35 group-hover:border-[#b58290]/50 group-hover:bg-[#A0717F]/8'
                            }`}>
                              {on && (
                                <span className={`animate-scale-in absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-current ${opt.text} flex items-center justify-center`}>
                                  <Icon name="check" className="w-3! h-3! text-[#1A1515]" />
                                </span>
                              )}
                              <span className={`inline-flex w-12 h-12 rounded-full items-center justify-center mb-3 transition-all duration-300 ${on ? `${opt.text}` : 'bg-[#EAD3CD]/5 text-[#CFCBCA]'}`}>
                                <Icon name={opt.icon} className="w-7! h-7!" />
                              </span>
                              <span className={`block text-xs font-bold uppercase transition-colors ${on ? opt.text : 'text-[#CFCBCA]'}`} style={{ letterSpacing: '0.2em' }}>{opt.label}</span>
                            </div>
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>

                  {action === 'rejected' && (
                    <div className="animate-fade-up">
                      <label htmlFor="severity" className="block font-serif text-xl font-semibold text-[#EAD3CD] mb-3">Issue Severity</label>
                      <select id="severity" value={severity} onChange={e => setSeverity(e.target.value)} className="field cursor-pointer">
                        <option value="minor">Minor - Surface issues</option>
                        <option value="moderate">Moderate - Noticeable flaws</option>
                        <option value="severe">Severe - Deep cleaning required</option>
                      </select>
                    </div>
                  )}

                  {action === 'maintenance' && (
                    <div className="animate-fade-up">
                      <label htmlFor="priority" className="block font-serif text-xl font-semibold text-[#EAD3CD] mb-3">Maintenance Priority</label>
                      <select id="priority" value={priority} onChange={e => setPriority(e.target.value)} className="field cursor-pointer">
                        <option value="low">Low - Routine</option>
                        <option value="normal">Normal - Standard fix</option>
                        <option value="urgent">Urgent - Immediate attention</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label htmlFor="notes" className="block font-serif text-xl font-semibold text-[#EAD3CD] mb-3">Professional Remarks</label>
                    <textarea id="notes" name="notes" rows={4} value={notes} onChange={e => setNotes(e.target.value)}
                      placeholder="Enter detailed observations or specific requirements..."
                      className="field" />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button type="submit" disabled={submitting || !action}
                      className="btn-rose btn-shine press flex-1 font-bold py-4 rounded-xl uppercase text-[11px] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2" style={{ letterSpacing: '0.22em' }}>
                      {submitting && <span className="spinner" aria-hidden="true" />}
                      {submitting ? 'Submitting…' : 'Submit Adjudication'}
                    </button>
                    <Link to="/inspector/dashboard" className="press px-8 py-4 text-[#CFCBCA] hover:text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 font-bold rounded-xl transition-all uppercase text-[11px] flex items-center justify-center" style={{ letterSpacing: '0.22em' }}>
                      Cancel
                    </Link>
                  </div>
                </form>
              </div>
            </section>
          </div>

          <div className="space-y-8">
            <section className="glass hairline rounded-3xl overflow-hidden animate-fade-up" style={{ '--i': 3 }}>
              <div className="px-6 py-5 border-b border-[#EAD3CD]/10 bg-[#1A1515]/30">
                <h4 className="font-serif text-xl font-semibold text-[#EAD3CD]">Cleaning Audit</h4>
              </div>
              <div className="p-6">
                {cleaningHistory.length > 0 ? (
                  <div className="space-y-6 relative before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-[#b58290]/60 before:to-transparent">
                    {cleaningHistory.map(log => (
                      <div key={log.id} className="relative pl-9">
                        <div className="absolute left-0 top-1 w-[23px] h-[23px] rounded-full border-2 border-[#b58290]/60 bg-[#2A2729] flex items-center justify-center z-10">
                          <div className="w-2 h-2 rounded-full bg-[#b58290]"></div>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#EAD3CD]">{log.user.name}</p>
                          <p className="text-[11px] text-[#CFCBCA]/55 mb-1">{fmtDateTime(log.created_at)}</p>
                          <p className="text-xs text-[#CFCBCA] leading-relaxed italic">"{log.notes || 'No notes provided'}"</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#CFCBCA]/60 text-center py-4 italic">No cleaning records found.</p>
                )}
              </div>
            </section>

            <section className="glass hairline rounded-3xl overflow-hidden animate-fade-up" style={{ '--i': 4 }}>
              <div className="px-6 py-5 border-b border-[#EAD3CD]/10 bg-[#1A1515]/30">
                <h4 className="font-serif text-xl font-semibold text-[#EAD3CD]">Inspection Logs</h4>
              </div>
              <div className="p-6">
                {inspectionHistory.length > 0 ? (
                  <div className="space-y-4">
                    {inspectionHistory.map(inspection => (
                      <div key={inspection.id} className="p-4 rounded-2xl border border-[#EAD3CD]/10 bg-[#1A1515]/30">
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <Pill tone={inspection.status === 'approved' ? 'approved' : 'rejected'}>{inspection.status}</Pill>
                          <span className="text-[11px] text-[#CFCBCA]/55">{fmtShort(inspection.created_at)}</span>
                        </div>
                        <p className="text-xs text-[#CFCBCA] line-clamp-2">{inspection.issue_description}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#CFCBCA]/60 text-center py-4 italic">No previous inspections.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  )
}
