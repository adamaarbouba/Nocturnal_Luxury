import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import ErrorState from '../../components/ErrorState'
import { loadErrorMessage } from '../../lib/errors'
import { useAuth, dashboardPathFor } from '../../context/AuthContext'
import { Aurora, EmptyState, Label, PageHeader, PageSkeleton, Pill } from '../admin/ui'

const fmtDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

// ponytail: coarse diffForHumans clone; enough for display parity
export function diffForHumans(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000)
  if (s < 60) return 'just now'
  const units = [[31536000, 'year'], [2592000, 'month'], [86400, 'day'], [3600, 'hour'], [60, 'minute']]
  for (const [sec, name] of units) {
    if (s >= sec) {
      const n = Math.floor(s / sec)
      return `${n} ${name}${n > 1 ? 's' : ''} ago`
    }
  }
}

// Ports resources/views/staff/my-applications.blade.php
export default function MyApplications() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    api.get('/staff/my-applications')
      .then(res => setApplications(res.data.applications))
      .catch(err => setError(loadErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  if (error) return <Layout><Aurora /><ErrorState message={error} onRetry={load} /></Layout>
  if (loading) return <Layout><Aurora /><PageSkeleton rows={3} label="Loading applications" /></Layout>

  const tone = s => (s === 'pending' ? 'pending' : s === 'approved' ? 'approved' : 'rejected')
  const bar = s => (s === 'pending' ? 'bg-amber-300' : s === 'approved' ? 'bg-emerald-300' : 'bg-rose-400')

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10">
        <Breadcrumbs links={[
          { label: 'Dashboard', url: dashboardPathFor(user) },
          { label: 'My Applications', url: '#' },
        ]} />

        <PageHeader eyebrow="Career Track" title="My Applications" subtitle="Track the lifecycle of your hotel work applications">
          <Link to="/staff/hotels" className="btn-rose btn-shine press inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-[11px] font-bold uppercase" style={{ letterSpacing: '0.2em' }}>
            <Icon name="building" className="w-4! h-4!" />
            Browse Hotels
          </Link>
        </PageHeader>

        {applications.length > 0 ? (
          <>
            {/* Card layout (mobile / tablet) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 xl:hidden">
              {applications.map((application, i) => (
                <article key={application.id} className="glass hairline hover-lift card-glow rounded-3xl p-7 relative overflow-hidden animate-fade-up" style={{ '--i': Math.min(i, 8) }}>
                  <span className={`absolute left-0 top-6 bottom-6 w-1 rounded-r-full ${bar(application.status)}`} />
                  <div className="flex justify-between items-start gap-3 mb-6 pb-6 border-b border-[#EAD3CD]/10">
                    <div className="min-w-0">
                      <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD] mb-1">{application.hotel?.name}</h3>
                      <p className="text-sm text-[#CFCBCA]/80 flex items-center gap-1.5">
                        <Icon name="location" className="w-3.5! h-3.5! text-[#b58290] shrink-0" />
                        {application.hotel?.city}, {application.hotel?.country}
                      </p>
                    </div>
                    <Pill tone={tone(application.status)} pulse={application.status === 'pending'}>
                      {application.status === 'pending' ? 'Pending' : application.status === 'approved' ? 'Approved' : 'Rejected'}
                    </Pill>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <Label className="mb-1.5">Target Role</Label>
                      <Pill tone="rose">{application.role}</Pill>
                    </div>
                    <div>
                      <Label className="mb-1.5">Proposed Package</Label>
                      <p className="font-serif text-xl font-semibold text-[#EAD3CD]">
                        {application.hourly_rate ? `$${Number(application.hourly_rate).toFixed(2)}/hr` : 'TBD'}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-5 border-t border-[#EAD3CD]/10">
                    <div>
                      <Label className="mb-1">Dispatched</Label>
                      <p className="text-xs text-[#CFCBCA]">{fmtDate(application.created_at)}</p>
                    </div>
                    <div className="text-right">
                      <Label className="mb-1">Reviewed</Label>
                      <p className="text-xs text-[#CFCBCA]">
                        {application.reviewed_at ? fmtDate(application.reviewed_at) : 'Pending Review'}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden xl:block glass hairline rounded-3xl overflow-hidden animate-fade-up">
              <div className="scroll-x">
                <table className="w-full text-left whitespace-nowrap">
                  <thead className="bg-[#1A1515]/40 border-b border-[#EAD3CD]/10">
                    <tr>
                      {['Establishment', 'Classification', 'Current Status', 'Remuneration', 'Dispatched On'].map(h => (
                        <th key={h} className="px-7 py-5 text-[10px] font-bold uppercase text-[#b58290]" style={{ letterSpacing: '0.22em' }}>{h}</th>
                      ))}
                      <th className="px-7 py-5 text-[10px] font-bold uppercase text-[#b58290] text-right" style={{ letterSpacing: '0.22em' }}>Adjudicated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAD3CD]/8">
                    {applications.map((application, i) => (
                      <tr key={application.id} className="hover:bg-[#A0717F]/10 transition-colors duration-300 animate-fade-up" style={{ '--i': Math.min(i, 8) }}>
                        <td className="px-7 py-5">
                          <p className="font-serif text-xl font-semibold text-[#EAD3CD]">{application.hotel?.name}</p>
                          <p className="text-sm text-[#CFCBCA]/75">{application.hotel?.city}, {application.hotel?.country}</p>
                        </td>
                        <td className="px-7 py-5"><Pill tone="rose">{application.role}</Pill></td>
                        <td className="px-7 py-5">
                          <Pill tone={tone(application.status)} pulse={application.status === 'pending'}>
                            {application.status === 'pending' ? 'Pending Review' : application.status === 'approved' ? 'Approved' : 'Rejected'}
                          </Pill>
                        </td>
                        <td className="px-7 py-5">
                          <span className="font-serif text-2xl font-semibold text-gradient-rose">
                            {application.hourly_rate ? `$${Number(application.hourly_rate).toFixed(2)}/hr` : 'TBD'}
                          </span>
                        </td>
                        <td className="px-7 py-5 text-sm font-semibold text-[#CFCBCA]">
                          {fmtDate(application.created_at)}
                          <div className="text-[10px] opacity-60 font-normal uppercase mt-0.5 tracking-wider">{diffForHumans(application.created_at)}</div>
                        </td>
                        <td className="px-7 py-5 text-right text-sm font-semibold text-[#CFCBCA]">
                          {application.reviewed_at ? (
                            <>
                              {fmtDate(application.reviewed_at)}
                              <div className="text-[10px] opacity-60 font-normal uppercase mt-0.5 tracking-wider">{diffForHumans(application.reviewed_at)}</div>
                            </>
                          ) : (
                            <span className="opacity-50 italic">Pending</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="glass hairline rounded-3xl">
            <EmptyState
              icon="file"
              title="No Applications Record"
              action={
                <Link to="/staff/hotels" className="btn-rose btn-shine press inline-flex px-8 py-4 rounded-xl text-[11px] font-bold uppercase" style={{ letterSpacing: '0.22em' }}>
                  Access Network Openings
                </Link>
              }
            >
              Your dossier is currently barren. Explore available properties below to establish your career.
            </EmptyState>
          </div>
        )}
      </div>
    </Layout>
  )
}
