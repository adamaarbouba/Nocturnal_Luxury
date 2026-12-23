import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../../components/Layout'
import Breadcrumbs from '../../../components/Breadcrumbs'
import Icon from '../../../components/Icon'
import api from '../../../lib/api'
import ErrorState from '../../../components/ErrorState'
import { loadErrorMessage } from '../../../lib/errors'
import { useAuth, dashboardPathFor } from '../../../context/AuthContext'
import { Aurora, EmptyState, Label, PageHeader, PageSkeleton, Pill } from '../../admin/ui'

// Ports resources/views/staff/hotels/index.blade.php
export default function StaffHotelsIndex() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    api.get('/staff/hotels').then(res => setData(res.data)).catch(err => setError(loadErrorMessage(err))).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  if (error) return <Layout><Aurora /><ErrorState message={error} onRetry={load} /></Layout>
  if (loading || !data) return <Layout><Aurora /><PageSkeleton rows={3} cards={3} label="Loading hotels" /></Layout>

  const { hotels, myApplications, workingAtHotels, role, isReceptionistBlocked } = data

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10">
        <Breadcrumbs links={[
          { label: 'Dashboard', url: dashboardPathFor(user) },
          { label: 'Browse Jobs', url: '#' },
        ]} />

        <PageHeader eyebrow="Career Network" title="Available Positions" subtitle={<>Explore hotels hiring <strong className="text-[#e3b9c4]">{role}s</strong> across our network</>}>
          <Link to="/staff/my-applications" className="press btn-shine inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-[11px] font-bold uppercase text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50 transition" style={{ letterSpacing: '0.2em' }}>
            <Icon name="file" className="w-4! h-4! text-[#b58290]" />
            Track Applications
          </Link>
        </PageHeader>

        {isReceptionistBlocked && (
          <div className="animate-fade-up mb-8 p-5 rounded-2xl border border-amber-300/25 bg-amber-400/10 relative overflow-hidden">
            <span className="absolute left-0 top-0 bottom-0 w-1 bg-amber-300" />
            <div className="flex items-start gap-3 pl-2">
              <Icon name="alert" className="w-5! h-5! text-amber-300 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-xs font-bold uppercase text-[#EAD3CD] mb-1" style={{ letterSpacing: '0.2em' }}>Restricted Action</h4>
                <p className="text-sm text-[#CFCBCA]">You are presently assigned to a hotel. Receptionist roles enforce a strict single-establishment workflow.</p>
              </div>
            </div>
          </div>
        )}

        {hotels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((hotel, i) => {
              const applicationStatus = myApplications[hotel.id] ?? null
              const isWorking = workingAtHotels.includes(hotel.id)
              const status = 'w-full text-center px-4 py-3.5 rounded-xl text-[11px] font-bold uppercase border'
              return (
                <article key={hotel.id} className="glass hairline hover-lift card-glow group rounded-3xl overflow-hidden relative flex flex-col animate-fade-up" style={{ '--i': Math.min(i, 8) }}>
                  <div className="p-7 sm:p-8 flex-grow">
                    <h3 className="font-serif text-3xl font-semibold text-[#EAD3CD] mb-2 leading-tight group-hover:text-gradient-rose transition-colors">{hotel.name}</h3>
                    <p className="text-xs uppercase text-[#CFCBCA]/70 mb-7 flex items-center gap-1.5" style={{ letterSpacing: '0.18em' }}>
                      <Icon name="location" className="w-3.5! h-3.5! text-[#b58290]" />
                      {hotel.city}, {hotel.country}
                    </p>

                    <div className="space-y-4 mb-6">
                      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EAD3CD]/8">
                        <Label>Room Count</Label>
                        <span className="font-semibold text-[#EAD3CD]">{hotel.rooms_count} Suites</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EAD3CD]/8">
                        <Label>Remuneration</Label>
                        <span className="font-serif text-lg font-semibold text-[#EAD3CD] text-right">
                          {hotel.default_hourly_wage ? `$${Number(hotel.default_hourly_wage).toFixed(2)}/hr` : 'Discussed upon hire'}
                        </span>
                      </div>
                      {hotel.rating && (
                        <div className="flex items-center justify-between gap-3">
                          <Label>Reputation</Label>
                          <span className="font-semibold text-[#EAD3CD] flex items-center gap-1">
                            <Icon name="star" className="w-3.5! h-3.5! text-amber-300" />
                            {hotel.rating} / 5.0
                          </span>
                        </div>
                      )}
                    </div>

                    {hotel.description && (
                      <p className="text-xs leading-relaxed text-[#CFCBCA]/80 line-clamp-3">{hotel.description}</p>
                    )}
                  </div>

                  <div className="p-7 sm:p-8 pt-0 mt-auto">
                    {isWorking ? (
                      <div className={`${status} bg-emerald-400/10 border-emerald-300/30 text-emerald-300`} style={{ letterSpacing: '0.18em' }}>Currently Employed</div>
                    ) : applicationStatus === 'pending' ? (
                      <div className={`${status} bg-amber-400/10 border-amber-300/30 text-amber-300`} style={{ letterSpacing: '0.18em' }}>Application Pending</div>
                    ) : applicationStatus === 'rejected' ? (
                      <div className={`${status} bg-rose-500/10 border-rose-300/30 text-rose-300`} style={{ letterSpacing: '0.18em' }}>Application Rejected</div>
                    ) : isReceptionistBlocked ? (
                      <div className={`${status} bg-[#CFCBCA]/5 border-[#CFCBCA]/20 text-[#CFCBCA]/50 cursor-not-allowed`} style={{ letterSpacing: '0.18em' }}>Blocked</div>
                    ) : (
                      <Link to={`/staff/hotels/${hotel.id}/apply`}
                        className="btn-rose btn-shine press block w-full text-center px-4 py-3.5 rounded-xl text-[11px] font-bold uppercase" style={{ letterSpacing: '0.2em' }}>
                        Submit Application
                      </Link>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="glass hairline rounded-3xl">
            <EmptyState icon="building" title="No Openings">There are currently no hotels accepting applications on our network.</EmptyState>
          </div>
        )}
      </div>
    </Layout>
  )
}
