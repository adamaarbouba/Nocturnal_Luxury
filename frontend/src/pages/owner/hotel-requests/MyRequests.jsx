import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../../components/Layout'
import api from '../../../lib/api'
import { fmtDate } from '../format'
import { EmptyState, PageHeader, PageSkeleton, Pill, btnPrimary } from '../ui'

// Ports resources/views/owner/hotel-requests/my-requests.blade.php
export default function MyRequests() {
  const [requests, setRequests] = useState(null)

  useEffect(() => {
    api.get('/owner/hotel-requests').then((res) => setRequests(res.data)).catch(() => {})
  }, [])

  if (!requests) return <Layout><PageSkeleton rows={2} /></Layout>

  const items = requests.data ?? []

  const accent = (status) => (status === 'pending' ? '#d9a9b5' : status === 'approved' ? '#7fd1a8' : '#e08a96')
  const tone = (status) => (status === 'pending' ? 'rose' : status === 'approved' ? 'green' : 'red')
  const statusLabel = (status) => (status === 'pending' ? 'Pending Review' : status === 'approved' ? 'Approved' : 'Rejected')

  return (
    <Layout>
      <PageHeader
        eyebrow="Applications"
        title="My Hotel Requests"
        actions={<Link to="/owner/hotel-requests/create" className={btnPrimary}>Request New Hotel</Link>}
      />

      {items.length > 0 ? (
        <div className="space-y-5">
          {items.map((request, i) => (
            <article key={request.id} className="glass hairline hover-lift card-glow relative overflow-hidden rounded-[1.5rem] p-6 sm:p-8 animate-fade-up" style={{ '--i': i }}>
              <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: accent(request.status), boxShadow: `0 0 18px ${accent(request.status)}` }} />
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <h3 className="font-serif text-3xl font-semibold text-[#EAD3CD] break-words min-w-0">{request.name}</h3>
                <Pill tone={tone(request.status)}>{statusLabel(request.status)}</Pill>
              </div>

              <p className="text-sm text-[#CFCBCA]/80 mb-5">Submitted: <strong className="text-[#EAD3CD]">{fmtDate(request.created_at, true)}</strong></p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                <div className="md:col-span-2 min-w-0">
                  <span className="eyebrow !text-[10px]">Location:</span>
                  <p className="mt-1 text-[#EAD3CD] break-words"><strong>{request.address}, {request.city}, {request.country}</strong></p>
                </div>
                <div className="min-w-0">
                  <span className="eyebrow !text-[10px]">Email:</span>
                  <p className="mt-1 text-[#EAD3CD] break-words"><strong>{request.email}</strong></p>
                </div>
                <div className="min-w-0">
                  <span className="eyebrow !text-[10px]">Phone:</span>
                  <p className="mt-1 text-[#EAD3CD]"><strong>{request.phone}</strong></p>
                </div>
              </div>

              {request.description && (
                <div className="mt-6 pt-5 border-t border-[#EAD3CD]/10">
                  <span className="eyebrow !text-[10px]">Description:</span>
                  <p className="mt-1 text-sm leading-relaxed text-[#CFCBCA]">{request.description}</p>
                </div>
              )}

              {request.status === 'approved' ? (
                <div className="mt-6 rounded-2xl border border-emerald-300/25 bg-emerald-400/10 p-5">
                  <p className="text-sm text-emerald-200"><strong>Approved by {request.reviewer?.name}</strong> on {fmtDate(request.reviewed_at)}</p>
                  {request.admin_notes && <p className="mt-2 text-sm text-emerald-200"><strong>Admin Notes:</strong> {request.admin_notes}</p>}
                  <p className="mt-3 text-sm font-semibold text-emerald-200">Your hotel has been created! You can now manage it from your dashboard.</p>
                </div>
              ) : request.status === 'rejected' ? (
                <div className="mt-6 rounded-2xl border border-rose-300/30 bg-rose-500/10 p-5">
                  <p className="text-sm text-rose-200"><strong>Rejected by {request.reviewer?.name}</strong> on {fmtDate(request.reviewed_at)}</p>
                  {request.admin_notes && <p className="mt-2 text-sm text-rose-200"><strong>Reason:</strong> {request.admin_notes}</p>}
                  <p className="mt-3 text-sm text-rose-200">You can submit a new request after addressing the concerns mentioned above.</p>
                </div>
              ) : (
                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#b58290]/30 bg-[#1A1515]/35 p-5">
                  <span className="spinner text-[#b58290]" aria-hidden="true" />
                  <p className="text-sm text-[#CFCBCA]">Your request is under review. An admin will review it shortly.</p>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          mark="R"
          title="You haven't submitted any hotel requests yet."
          action="Submit Your First Hotel Request"
          to="/owner/hotel-requests/create"
        />
      )}
    </Layout>
  )
}
