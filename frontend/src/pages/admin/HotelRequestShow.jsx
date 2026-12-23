import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import { Aurora, ErrorState, Label, PageHeader, PageSkeleton, Pill } from './ui'

const statusTone = { pending: 'pending', approved: 'approved', rejected: 'rejected' }
const ucfirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '')

export default function HotelRequestShow() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [request, setRequest] = useState(null)
  const [error, setError] = useState(null)

  const load = () =>
    api.get(`/admin/hotel-requests/${id}`).then((res) => setRequest(res.data.request)).catch(() => setRequest({ error: true }))
  useEffect(() => { load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!request) return <Layout><Aurora /><PageSkeleton rows={3} label="Loading request" /></Layout>
  if (request.error) return <Layout><ErrorState>Failed to load request.</ErrorState></Layout>

  const approve = async () => {
    try {
      await api.post(`/admin/hotel-requests/${id}/approve`)
      navigate('/admin/hotel-requests')
    } catch (err) {
      setError(err.response?.data?.message ?? 'Approval failed.')
    }
  }

  const reject = async () => {
    const reason = window.prompt(`Reject ${request.name}? Enter rejection reason (required):`)
    if (reason === null) return
    if (!reason.trim()) return setError('Rejection reason is explicitly required.')
    try {
      await api.post(`/admin/hotel-requests/${id}/reject`, { admin_notes: reason.trim() })
      navigate('/admin/hotel-requests')
    } catch (err) {
      setError(err.response?.data?.message ?? err.response?.data?.errors?.admin_notes?.[0] ?? 'Rejection failed.')
    }
  }

  const fields = [
    ['Owner Email', request.owner?.email, 'mail'],
    ['Hotel Address', request.address, 'map-pin'],
    ['Hotel Contact Email', request.email, 'mail'],
  ]

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10 max-w-4xl mx-auto">
        <Breadcrumbs links={[
          { label: 'Admin', url: '/admin' },
          { label: 'Hotel Requests', url: '/admin/hotel-requests' },
          { label: request.name, url: '#' },
        ]} />

        <PageHeader eyebrow="Hotel Submission" title={`Request: ${request.name}`} subtitle={`Submitted by ${request.owner?.name}`}>
          <Link to="/admin/hotel-requests" className="press btn-shine inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-[11px] font-bold uppercase text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50 transition" style={{ letterSpacing: '0.2em' }}>
            <Icon name="arrow-left" className="w-4! h-4!" /> Back to Requests
          </Link>
        </PageHeader>

        <section className="glass-strong hairline rounded-3xl p-7 sm:p-10 animate-fade-up" style={{ '--i': 2 }}>
          <div className="flex items-center justify-between gap-4 mb-9">
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD]">Request Details</h3>
            <Pill tone={statusTone[request.status] ?? 'neutral'} pulse={request.status === 'pending'}>{ucfirst(request.status)}</Pill>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7">
            {fields.map(([label, value, icon], i) => (
              <div key={label} className={`flex gap-4 pb-6 border-b border-[#EAD3CD]/8 min-w-0 ${i === 1 ? 'md:col-span-2' : ''}`}>
                <span className="w-10 h-10 shrink-0 rounded-xl surface-raised flex items-center justify-center text-[#b58290]"><Icon name={icon} className="w-5! h-5!" /></span>
                <div className="min-w-0">
                  <Label className="mb-1.5">{label}</Label>
                  <p className="text-sm text-[#EAD3CD] break-words">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {request.description && (
            <div className="mt-8">
              <Label className="mb-2">Description provided</Label>
              <p className="text-sm sm:text-base text-[#CFCBCA] leading-relaxed">{request.description}</p>
            </div>
          )}

          {request.admin_notes && (
            <div className="mt-8 rounded-2xl p-5 bg-[#A0717F]/10 border border-[#A0717F]/25">
              <Label className="mb-2">Admin Notes</Label>
              <p className="text-sm text-[#EAD3CD]">{request.admin_notes}</p>
            </div>
          )}

          {error && <p className="shake text-sm text-rose-300 mt-6 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-300/25" role="alert">{error}</p>}

          {request.status === 'pending' && (
            <div className="mt-10 pt-8 border-t border-[#EAD3CD]/10 flex flex-col sm:flex-row gap-3">
              <button onClick={approve} className="btn-rose btn-shine press px-9 py-4 rounded-xl text-[11px] font-bold uppercase flex-1 sm:flex-none" style={{ letterSpacing: '0.2em' }}>
                Approve
              </button>
              <button onClick={reject} className="press px-9 py-4 rounded-xl text-[11px] font-bold uppercase text-[#CFCBCA] border border-[#EAD3CD]/15 hover:border-rose-300/50 hover:text-rose-200 hover:bg-rose-500/10 transition flex-1 sm:flex-none" style={{ letterSpacing: '0.2em' }}>
                Reject
              </button>
            </div>
          )}
        </section>
      </div>
    </Layout>
  )
}
