import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../../components/Layout'
import Breadcrumbs from '../../../components/Breadcrumbs'
import api from '../../../lib/api'
import { money, timeAgo, ucfirst } from '../format'
import { PageHeader, PageSkeleton, Panel, Pill, btnGhost, td, th } from '../ui'

const roleTone = (role) => (role === 'cleaner' ? 'blue' : role === 'inspector' ? 'violet' : 'green')

// Ports resources/views/owner/staff/applications.blade.php
export default function StaffApplications() {
  const [data, setData] = useState(null)
  const [rates, setRates] = useState({})

  const load = () => api.get('/owner/staff/applications').then((res) => setData(res.data)).catch(() => {})

  useEffect(() => { load() }, [])

  const approve = async (e, app) => {
    e.preventDefault()
    try {
      await api.post(`/owner/staff/applications/${app.id}/approve`, { hourly_rate: rates[app.id] ?? app.hotel.default_hourly_wage ?? '15.00' })
      load()
    } catch {
      // ponytail: inline errors skipped, list refresh reflects failure to change state
    }
  }

  const reject = async (app) => {
    if (!confirm('Reject this application?')) return
    await api.post(`/owner/staff/applications/${app.id}/reject`)
    load()
  }

  if (!data) return <Layout><PageSkeleton rows={2} /></Layout>

  const { pendingApplications, reviewedApplications } = data

  return (
    <Layout>
      <Breadcrumbs links={[{ label: 'Owner Dashboard', url: '/owner/dashboard' }, { label: 'Staff Applications', url: '#' }]} />

      <PageHeader
        eyebrow="Recruitment"
        title="Staff Applications"
        subtitle="Review and manage staff applications for your hotels"
        actions={<Link to="/owner/dashboard" className={btnGhost}>← Back to Dashboard</Link>}
      />

      {/* Pending Applications */}
      <Panel
        eyebrow="Awaiting Decision" className="mb-8" flush i={1}
        title={
          <span className="inline-flex items-center gap-3">
            Pending Applications
            {pendingApplications.length > 0 && (
              <span className="btn-rose inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 font-sans text-sm font-bold text-white">
                {pendingApplications.length}
              </span>
            )}
          </span>
        }
      >
        {pendingApplications.length > 0 ? (
          <div className="stagger divide-y divide-[#EAD3CD]/10 border-t border-[#EAD3CD]/10">
            {pendingApplications.map((application) => (
              <div key={application.id} className="px-5 sm:px-8 py-6 transition hover:bg-[#A0717F]/8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <h4 className="font-serif text-2xl font-semibold text-[#EAD3CD]">{application.user.name}</h4>
                      <Pill tone={roleTone(application.role)}>{ucfirst(application.role)}</Pill>
                    </div>
                    <p className="mb-1 text-sm text-[#CFCBCA]"><strong className="text-[#EAD3CD]">Hotel:</strong> {application.hotel.name}</p>
                    <p className="mb-1 text-sm text-[#CFCBCA] break-words"><strong className="text-[#EAD3CD]">Email:</strong> {application.user.email}</p>
                    {application.message && <p className="mt-3 border-l-2 border-[#b58290]/50 pl-4 text-sm italic text-[#CFCBCA]">"{application.message}"</p>}
                    <p className="mt-3 text-xs text-[#CFCBCA]/60">Applied {timeAgo(application.created_at)}</p>
                  </div>

                  <div className="flex flex-col gap-3 md:min-w-[14rem] rounded-2xl border border-[#EAD3CD]/10 bg-[#1A1515]/35 p-4">
                    <form onSubmit={(e) => approve(e, application)} className="flex flex-col gap-2">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CFCBCA]/80">Hourly Rate ($)</label>
                      <input type="number" step="0.01" min="0.01"
                        defaultValue={application.hotel.default_hourly_wage ?? '15.00'}
                        onChange={(e) => setRates({ ...rates, [application.id]: e.target.value })}
                        className="field !py-2 !text-sm" />
                      <button type="submit" className="btn-rose btn-shine press rounded-xl px-4 py-2.5 text-sm font-semibold">
                        Approve
                      </button>
                    </form>
                    <button onClick={() => reject(application)} className="press w-full rounded-xl border border-rose-300/30 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25">
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 pb-12 pt-4 text-center">
            <p className="text-[#CFCBCA]">No pending applications at this time.</p>
          </div>
        )}
      </Panel>

      {/* Recently Reviewed Applications */}
      <Panel eyebrow="History" title="Recently Reviewed" flush i={2}>
        {reviewedApplications.length > 0 ? (
          <div className="scroll-x">
            <table className="w-full min-w-[40rem] text-left">
              <thead className="border-y border-[#EAD3CD]/10 bg-[#1A1515]/40">
                <tr>
                  {['Applicant', 'Hotel', 'Role', 'Status', 'Rate', 'Reviewed'].map((h) => <th key={h} className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAD3CD]/10">
                {reviewedApplications.map((app) => (
                  <tr key={app.id} className="transition-colors hover:bg-[#A0717F]/10">
                    <td className={`${td} font-semibold text-[#EAD3CD]`}>{app.user.name}</td>
                    <td className={td}>{app.hotel.name}</td>
                    <td className={td}>{ucfirst(app.role)}</td>
                    <td className={td}>
                      <Pill tone={app.status === 'approved' ? 'green' : 'red'}>{ucfirst(app.status)}</Pill>
                    </td>
                    <td className={td}>{app.hourly_rate ? `$${money(app.hourly_rate)}` : '—'}</td>
                    <td className={`${td} text-[#CFCBCA]/60`}>{app.reviewed_at ? timeAgo(app.reviewed_at) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 pb-12 pt-4 text-center">
            <p className="text-[#CFCBCA]">No reviewed applications yet.</p>
          </div>
        )}
      </Panel>
    </Layout>
  )
}
