import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../../components/Layout'
import api from '../../../lib/api'
import { fmtDate, timeAgo, ucfirst } from '../format'
import { PageSkeleton, Panel, Pill, btnGhost, btnPrimary } from '../ui'

const priorityTone = (p) => (p === 'urgent' ? 'red' : p === 'normal' ? 'amber' : 'green')
const statusTone = (s) => (s === 'pending' ? 'amber' : s === 'in-progress' ? 'blue' : 'green')

// Ports resources/views/owner/maintenance/show.blade.php
export default function MaintenanceShow() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [request, setRequest] = useState(null)
  const [nextStatus, setNextStatus] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    api.get(`/owner/maintenance/${id}`).then((res) => setRequest(res.data.maintenanceRequest)).catch(() => {})
  }, [id])

  const submit = async (e) => {
    e.preventDefault()
    setErrors({})
    try {
      await api.post(`/owner/maintenance/${id}/transition`, { next_status: nextStatus, completion_notes: notes })
      navigate('/owner/maintenance')
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
    }
  }

  if (!request) return <Layout><PageSkeleton rows={2} /></Layout>

  const choice = (value, title, hint) => (
    <label className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${nextStatus === value ? 'border-[#b58290] bg-[#A0717F]/15 shadow-[0_10px_30px_-15px_rgba(160,113,127,0.8)]' : 'border-[#EAD3CD]/15 bg-[#1A1515]/30 hover:border-[#b58290]/50'}`}>
      <input type="radio" name="next_status" value={value} required className="h-4 w-4 accent-[#b58290]"
        checked={nextStatus === value} onChange={(e) => setNextStatus(e.target.value)} />
      <span className="text-[#EAD3CD]">
        <strong>{title}</strong>
        <span className="block text-xs text-[#CFCBCA]/80">{hint}</span>
      </span>
    </label>
  )

  const eyebrowCls = 'eyebrow !text-[10px]'

  return (
    <Layout>
      <Link to="/owner/maintenance" className="link-underline mb-8 text-sm text-[#b58290] hover:text-[#EAD3CD] transition-colors">← Back to Maintenance</Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <header className="animate-fade-up">
            <p className="eyebrow">Maintenance Request</p>
            <h1 className="display-lg mt-3">Room {request.room.room_number} Maintenance</h1>
            <p className="mt-3 text-lg text-[#EAD3CD]/90">{request.hotel.name}</p>
            <p className="mt-1 text-sm text-[#CFCBCA]/70">Room Type: {request.room.room_type} | Capacity: {request.room.capacity} guests</p>
            <div className="line-grow mt-6 h-px w-40 bg-gradient-to-r from-[#b58290] to-transparent" style={{ '--i': 2 }} />
          </header>

          <Panel eyebrow="Overview" title="Request Details" i={1}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className={eyebrowCls}>Inspector:</p>
                <p className="mt-1.5 text-lg text-[#EAD3CD]">{request.inspector.name}</p>
              </div>
              <div>
                <p className={eyebrowCls}>Priority:</p>
                <p className="mt-2"><Pill tone={priorityTone(request.priority)}>{ucfirst(request.priority)}</Pill></p>
              </div>
              <div>
                <p className={eyebrowCls}>Requested:</p>
                <p className="mt-1.5 text-[#EAD3CD]">{fmtDate(request.created_at, true)}</p>
              </div>
              <div>
                <p className={eyebrowCls}>Status:</p>
                <p className="mt-2"><Pill tone={statusTone(request.status)}>{ucfirst(request.status.replace('-', ' '))}</Pill></p>
              </div>
            </div>
          </Panel>

          <Panel eyebrow="Report" title="Issue Description" i={2}>
            <p className="leading-relaxed text-[#CFCBCA]">{request.issue_description || 'No description provided'}</p>
          </Panel>

          {request.status !== 'completed' ? (
            <Panel eyebrow="Resolution" title="Choose Next Action" i={3}>
              <p className="mb-6 text-sm text-[#CFCBCA]/85">What should happen with this room after maintenance?</p>

              <form onSubmit={submit} className="space-y-6">
                <div>
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CFCBCA]/80">Next Status</p>
                  <div className="space-y-3">
                    {choice('Cleaning', 'Send to Cleaning', 'Room needs professional cleaning before guests')}
                    {choice('Available', 'Send to Available', 'Maintenance complete, room ready for guests')}
                  </div>
                  {errors.next_status && <p className="shake mt-2 text-sm text-rose-300">{errors.next_status[0]}</p>}
                </div>

                <div>
                  <label htmlFor="completion_notes" className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CFCBCA]/80">Completion Notes (Optional)</label>
                  <p className="mb-2 text-xs text-[#CFCBCA]/60">Document what was done or next steps</p>
                  <textarea id="completion_notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Maintenance completed. AC unit serviced and working. Ready for guests."
                    aria-invalid={errors.completion_notes ? 'true' : undefined}
                    className="field" />
                  {errors.completion_notes && <p className="shake mt-2 text-sm text-rose-300">{errors.completion_notes[0]}</p>}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button type="submit" className={`${btnPrimary} flex-1`}>Update Room Status</button>
                  <Link to="/owner/maintenance" className={`${btnGhost} flex-1`}>Cancel</Link>
                </div>
              </form>
            </Panel>
          ) : (
            <div className="animate-fade-up rounded-[1.5rem] border border-emerald-300/25 bg-emerald-400/10 p-6 sm:p-8" style={{ '--i': 3 }}>
              <h3 className="font-serif text-2xl font-semibold text-emerald-300 mb-3">Maintenance Completed</h3>
              <div className="space-y-2 text-[#CFCBCA]">
                <p><strong className="text-[#EAD3CD]">Completed At:</strong> {fmtDate(request.completed_at, true)}</p>
                <p><strong className="text-[#EAD3CD]">Room Status:</strong> {request.room.status}</p>
                {request.completion_notes && <p><strong className="text-[#EAD3CD]">Notes:</strong> {request.completion_notes}</p>}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-1 min-w-0">
          <div className="glass-strong hairline animate-slide-left rounded-[1.5rem] p-6 lg:sticky lg:top-24" style={{ '--i': 2 }}>
            <p className="eyebrow mb-1">Snapshot</p>
            <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD] mb-5">Room Status Summary</h3>
            <div className="space-y-4 text-sm">
              <div className="pb-4 border-b border-[#EAD3CD]/10">
                <p className={eyebrowCls}>Current Status</p>
                <p className="mt-2">
                  <Pill tone={request.room.status === 'Maintenance' ? 'amber' : 'mist'}>{request.room.status}</Pill>
                </p>
              </div>
              <div className="pb-4 border-b border-[#EAD3CD]/10">
                <p className={eyebrowCls}>Priority Level</p>
                <p className="mt-1.5 capitalize text-[#EAD3CD]">{request.priority}</p>
              </div>
              <div className="pb-4 border-b border-[#EAD3CD]/10">
                <p className={eyebrowCls}>Request Age</p>
                <p className="mt-1.5 text-[#EAD3CD]">{timeAgo(request.created_at)}</p>
              </div>
              <div>
                <p className={`${eyebrowCls} mb-3`}>Quick Actions</p>
                <Link to="/owner/maintenance" className={`${btnPrimary} w-full`}>View All Maintenance</Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </Layout>
  )
}
