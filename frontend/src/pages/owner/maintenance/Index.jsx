import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../../components/Layout'
import api from '../../../lib/api'
import { fmtDate, ucfirst } from '../format'
import { CountUp, EmptyState, PageHeader, PageSkeleton, Pill, btnGhost, btnPrimary } from '../ui'

const priorityTone = (p) => (p === 'urgent' ? 'red' : p === 'normal' ? 'amber' : 'green')
const statusTone = (s) => (s === 'pending' ? 'amber' : s === 'in-progress' ? 'blue' : 'green')
const priorityColor = (p) => (p === 'urgent' ? '#e08a96' : p === 'normal' ? '#e8b86d' : '#7fd1a8')

// Ports resources/views/owner/maintenance/index.blade.php
export default function MaintenanceIndex() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/owner/maintenance').then((res) => setData(res.data)).catch(() => {})
  }, [])

  if (!data) return <Layout><PageSkeleton rows={3} /></Layout>

  const { maintenanceRequests } = data
  const countByStatus = (s) => maintenanceRequests.filter((r) => r.status === s).length

  return (
    <Layout>
      <PageHeader
        eyebrow="Operations"
        title="Maintenance Management"
        subtitle="Review and manage maintenance requests from inspectors"
        actions={<Link to="/owner/dashboard" className={btnGhost}>← Back to Dashboard</Link>}
      />

      <div className="grid grid-cols-3 gap-3 sm:gap-5 mb-10">
        {[['Pending', 'pending', '#e8b86d'], ['In Progress', 'in-progress', '#8fb8d8'], ['Completed', 'completed', '#7fd1a8']].map(([label, key, color], i) => (
          <div key={key} className="glass hairline relative overflow-hidden rounded-2xl p-4 sm:p-6 text-center animate-fade-up" style={{ '--i': i }}>
            <span className="absolute inset-x-6 top-0 h-[2px] rounded-b-full" style={{ background: color, boxShadow: `0 0 14px ${color}` }} />
            <div className="font-serif text-4xl sm:text-6xl font-semibold text-[#EAD3CD]"><CountUp value={countByStatus(key)} /></div>
            <p className="mt-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CFCBCA]/80">{label}</p>
          </div>
        ))}
      </div>

      {maintenanceRequests.length === 0 ? (
        <EmptyState mark="M" title="No maintenance requests at this time" text="All your rooms are in good condition" />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {maintenanceRequests.map((request, i) => (
            <article key={request.id} className="glass hairline hover-lift card-glow relative overflow-hidden rounded-[1.5rem] p-6 sm:p-7 animate-fade-up flex flex-col" style={{ '--i': i }}>
              <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: priorityColor(request.priority) }} />
              <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
                <div className="min-w-0">
                  <h3 className="font-serif text-3xl font-semibold text-[#EAD3CD] leading-tight">
                    Room {request.room.room_number}
                    <span className="block text-sm font-sans font-normal text-[#CFCBCA]/80 mt-1"> - {request.hotel.name}</span>
                  </h3>
                  <p className="mt-3 text-sm text-[#CFCBCA]"><strong className="text-[#EAD3CD]">Inspector:</strong> {request.inspector.name}</p>
                  <p className="mt-1 text-xs text-[#CFCBCA]/60">Requested: {fmtDate(request.created_at, true)}</p>
                </div>
                <div className="flex flex-col items-start sm:items-end gap-2">
                  <Pill tone={priorityTone(request.priority)}>{ucfirst(request.priority)} Priority</Pill>
                  <Pill tone={statusTone(request.status)}>{ucfirst(request.status.replace('-', ' '))}</Pill>
                </div>
              </div>

              <div className="rounded-2xl border border-[#EAD3CD]/10 bg-[#1A1515]/40 p-4 mb-4">
                <p className="text-sm"><strong className="text-[#EAD3CD]">Issue Description:</strong></p>
                <p className="mt-1 text-sm leading-relaxed text-[#CFCBCA]">{request.issue_description || 'No description provided'}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-[#CFCBCA] mb-4">
                <div><span className="font-semibold text-[#EAD3CD]">Room Type:</span> {request.room.room_type}</div>
                <div><span className="font-semibold text-[#EAD3CD]">Capacity:</span> {request.room.capacity} guests</div>
              </div>

              {request.status === 'completed' && request.completion_notes && (
                <div className="mb-4 rounded-2xl border border-emerald-300/25 bg-emerald-400/10 p-4">
                  <p className="text-xs text-emerald-300"><strong>Completion Notes:</strong></p>
                  <p className="mt-1 text-sm text-emerald-200">{request.completion_notes}</p>
                </div>
              )}

              <div className="mt-auto">
                {request.status !== 'completed' ? (
                  <Link to={`/owner/maintenance/${request.id}`} className={`${btnPrimary} w-full`}>
                    Manage Room
                  </Link>
                ) : (
                  <div className="rounded-2xl border border-emerald-300/25 bg-emerald-400/10 p-3 text-center">
                    <p className="text-sm font-semibold text-emerald-300">Completed on {fmtDate(request.completed_at, true)}</p>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </Layout>
  )
}
