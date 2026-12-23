import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import Alert from '../../components/Alert'
import Pagination from './Pagination'
import { Aurora, Avatar, ErrorState, Label, Modal, PageHeader, PageSkeleton, Pill, EmptyState } from './ui'
import api from '../../lib/api'

const fmtDate = (s) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const card = 'glass hairline hover-lift card-glow rounded-3xl p-6 sm:p-8 animate-fade-up'

export default function HotelRequestsIndex() {
  const [data, setData] = useState(null)
  const [tab, setTab] = useState('pending')
  const [pages, setPages] = useState({ pending_page: 1, approved_page: 1, rejected_page: 1 })
  const [flash, setFlash] = useState(null)
  const [modal, setModal] = useState(null) // { type: 'approve'|'reject', id, name }
  const [notes, setNotes] = useState('')
  const [rejectError, setRejectError] = useState('')

  const load = (p = pages) =>
    api.get('/admin/hotel-requests', { params: p }).then((res) => setData(res.data)).catch(() => setData({ error: true }))

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const onPage = (key, p) => {
    const next = { ...pages, [key]: p }
    setPages(next)
    load(next)
  }

  const openModal = (type, request) => {
    setModal({ type, id: request.id, name: request.name })
    setNotes('')
    setRejectError('')
  }

  const submitApprove = async () => {
    try {
      const res = await api.post(`/admin/hotel-requests/${modal.id}/approve`, { admin_notes: notes || null })
      setFlash({ type: 'success', message: res.data.message })
    } catch (err) {
      setFlash({ type: 'error', message: err.response?.data?.message ?? 'Approval failed.' })
    }
    setModal(null)
    load()
  }

  const submitReject = async () => {
    const trimmed = notes.trim()
    if (!trimmed) return setRejectError('Rejection reason is required.')
    if (trimmed.length < 10) return setRejectError('Rejection reason must be at least 10 characters.')
    try {
      const res = await api.post(`/admin/hotel-requests/${modal.id}/reject`, { admin_notes: trimmed })
      setFlash({ type: 'success', message: res.data.message })
    } catch (err) {
      setFlash({ type: 'error', message: err.response?.data?.message ?? err.response?.data?.errors?.admin_notes?.[0] ?? 'Rejection failed.' })
    }
    setModal(null)
    load()
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setModal(null)
      if (e.key === 'Enter' && modal) modal.type === 'approve' ? submitApprove() : submitReject()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (!data) return <Layout><Aurora /><PageSkeleton rows={3} label="Loading hotel requests" /></Layout>
  if (data.error) return <Layout><ErrorState>Failed to load hotel requests.</ErrorState></Layout>

  const { pendingRequests, approvedRequests, rejectedRequests } = data
  const tabs = [
    ['pending', 'Pending', pendingRequests.total],
    ['approved', 'Approved', approvedRequests.total],
    ['rejected', 'Rejected', rejectedRequests.total],
  ]

  const Info = ({ label, children }) => (
    <div className="border-t border-[#EAD3CD]/10 pt-3 min-w-0">
      <Label className="mb-1.5">{label}</Label>
      <p className="text-sm text-[#EAD3CD] break-words">{children}</p>
    </div>
  )

  const secondaryBtn = 'press btn-shine px-4 py-3 rounded-xl font-semibold text-sm text-[#CFCBCA] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:border-rose-300/50 hover:text-rose-200 hover:bg-rose-500/10 transition'

  const reviewed = (list, key, verb, tone, noteLabel) => (
    <>
      <div className="space-y-4">
        {list.data.map((request, i) => (
          <div key={request.id} className={card} style={{ '--i': Math.min(i, 6) }}>
            <div className="flex justify-between items-start gap-4">
              <div className="flex items-start gap-4 min-w-0 flex-1">
                <Avatar name={request.name} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD]">{request.name}</h3>
                  <p className={`text-xs mt-1 ${tone === 'approved' ? 'text-[#e3b9c4]' : 'text-rose-300'}`}>
                    {verb} by <span className="text-[#EAD3CD]">{request.reviewer?.name}</span> on {fmtDate(request.reviewed_at)}
                  </p>
                  {request.admin_notes && (
                    <div className="border-t border-[#EAD3CD]/10 mt-4 pt-4">
                      <Label className="mb-1.5">{noteLabel}</Label>
                      <p className="text-sm text-[#EAD3CD]">{request.admin_notes}</p>
                    </div>
                  )}
                </div>
              </div>
              <Pill tone={tone}>{verb}</Pill>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8"><Pagination paginator={list} onPage={(p) => onPage(key, p)} /></div>
    </>
  )

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10">
        <PageHeader eyebrow="Review Queue" title="Hotel Requests" subtitle="Review new hotel submissions" />

        {flash?.type === 'success' && <Alert key={flash.message} variant="success" className="mb-6">{flash.message}</Alert>}
        {flash?.type === 'error' && <Alert key={flash.message} variant="error" className="mb-6">{flash.message}</Alert>}

        {/* Tabs */}
        <div className="mb-8 inline-flex max-w-full overflow-x-auto scroll-x p-1.5 rounded-2xl glass animate-fade-up" style={{ '--i': 2 }} role="tablist">
          {tabs.map(([key, label, count]) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`press relative px-5 sm:px-7 py-3 rounded-xl text-xs font-bold uppercase whitespace-nowrap transition-all duration-300 flex items-center gap-2.5 ${tab === key ? 'btn-rose text-white' : 'text-[#CFCBCA] hover:text-[#EAD3CD] hover:bg-[#EAD3CD]/5'}`}
              style={{ letterSpacing: '0.16em' }}
            >
              {label}
              <span className={`min-w-6 h-6 px-1.5 rounded-full inline-flex items-center justify-center text-[11px] ${tab === key ? 'bg-white/20' : 'bg-[#1A1515]/50 text-[#b58290]'}`}>{count}</span>
            </button>
          ))}
        </div>

        {tab === 'pending' && (
          pendingRequests.data.length > 0 ? (
            <>
              <div className="space-y-5">
                {pendingRequests.data.map((request, i) => (
                  <div key={request.id} className={card} style={{ '--i': Math.min(i, 6) }}>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="md:col-span-2 min-w-0">
                        <div className="flex items-start gap-4">
                          <Avatar name={request.name} />
                          <div className="min-w-0">
                            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] leading-tight">{request.name}</h3>
                            <p className="text-xs text-[#CFCBCA]/70 mt-1">From <span className="font-semibold text-[#EAD3CD]">{request.owner?.name}</span></p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6">
                          <Info label="Location">{request.address}</Info>
                          <Info label="Contact">{request.email}</Info>
                        </div>

                        {request.description && (
                          <div className="mt-5"><Info label="Description">{request.description}</Info></div>
                        )}
                      </div>

                      <div className="flex flex-col gap-3 md:justify-center">
                        <button onClick={() => openModal('approve', request)} className="btn-rose btn-shine press px-4 py-3.5 rounded-xl font-bold text-sm">
                          Approve
                        </button>
                        <button onClick={() => openModal('reject', request)} className={secondaryBtn}>
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8"><Pagination paginator={pendingRequests} onPage={(p) => onPage('pending_page', p)} /></div>
            </>
          ) : (
            <div className="glass hairline rounded-3xl"><EmptyState icon="checkmark" title="No pending requests">All caught up!</EmptyState></div>
          )
        )}

        {tab === 'approved' && (
          approvedRequests.data.length > 0 ? reviewed(approvedRequests, 'approved_page', 'Approved', 'approved', 'Notes') : (
            <div className="glass hairline rounded-3xl"><EmptyState icon="clipboard-check" title="No approved requests" /></div>
          )
        )}

        {tab === 'rejected' && (
          rejectedRequests.data.length > 0 ? reviewed(rejectedRequests, 'rejected_page', 'Rejected', 'rejected', 'Reason') : (
            <div className="glass hairline rounded-3xl"><EmptyState icon="close" title="No rejected requests" /></div>
          )
        )}
      </div>

      {/* Approve / Reject modal */}
      {modal && (
        <Modal onClose={() => setModal(null)}>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] mb-6 leading-tight">
            {modal.type === 'approve' ? `Approve "${modal.name}"?` : `Reject "${modal.name}"?`}
          </h3>
          <div className="mb-7">
            <label className="block text-[10px] font-bold uppercase text-[#b58290] mb-3" style={{ letterSpacing: '0.22em' }}>
              {modal.type === 'approve' ? 'Notes (Optional)' : 'Reason (Required - min 10 characters)'}
            </label>
            <textarea
              className="field"
              rows="3"
              placeholder={modal.type === 'approve' ? 'Add any approval notes...' : 'Enter rejection reason...'}
              value={notes}
              onChange={(e) => { setNotes(e.target.value); setRejectError('') }}
              aria-invalid={modal.type === 'reject' && rejectError ? 'true' : undefined}
              autoFocus
            ></textarea>
            {modal.type === 'reject' && rejectError && <div className="shake text-sm text-rose-300 mt-2">{rejectError}</div>}
          </div>
          <div className="flex gap-3">
            <button
              type="button" onClick={() => setModal(null)}
              className="press flex-1 px-4 py-3.5 rounded-xl border border-[#EAD3CD]/15 text-[#CFCBCA] hover:bg-[#EAD3CD]/8 hover:text-[#EAD3CD] transition"
            >
              Cancel
            </button>
            {modal.type === 'approve' ? (
              <button type="button" onClick={submitApprove} className="btn-rose btn-shine press flex-1 px-4 py-3.5 rounded-xl font-bold">
                Approve
              </button>
            ) : (
              <button
                type="button" onClick={submitReject}
                className="press flex-1 px-4 py-3.5 rounded-xl font-bold text-white bg-rose-500/80 hover:bg-rose-500 border border-rose-300/40 transition"
              >
                Reject
              </button>
            )}
          </div>
        </Modal>
      )}
    </Layout>
  )
}
