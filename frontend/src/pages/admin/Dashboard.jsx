import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import { Aurora, Avatar, CountUp, EmptyState, ErrorState, Label, PageHeader, PageSkeleton, Pill, ucfirst } from './ui'

const fmtDate = (s) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

const statusTone = (s) => (s === 'approved' ? 'approved' : s === 'rejected' ? 'rejected' : 'pending')

export default function Dashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setData(res.data)).catch(() => setData({ error: true }))
  }, [])

  if (!data) return <Layout><Aurora /><PageSkeleton cards={4} rows={3} label="Loading dashboard" /></Layout>
  if (data.error) return <Layout><ErrorState>Failed to load dashboard.</ErrorState></Layout>

  const { stats, systemUsers, recentRequests } = data
  const total = stats.pendingRequests + stats.approvedRequests + stats.rejectedRequests
  const rate = total > 0 ? Math.round((stats.approvedRequests / total) * 100) : 0

  const kpis = [
    ['Total Hotels', stats.totalHotels, 'Active properties', 'building-office'],
    ['Total Users', stats.totalUsers, 'Registered members', 'users'],
    ['Total Bookings', stats.totalBookings, 'All-time total', 'calendar'],
    ['Approval Rate', `${rate}%`, 'Hotel requests', 'chart-bar'],
  ]
  const breakdown = [
    [stats.pendingRequests, 'Pending', 'bg-amber-300', 'text-amber-300'],
    [stats.approvedRequests, 'Approved', 'bg-emerald-300', 'text-emerald-300'],
    [stats.rejectedRequests, 'Rejected', 'bg-rose-400', 'text-rose-300'],
  ]

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10">
        <Breadcrumbs links={[
          { label: 'Admin', url: '/admin' },
          { label: 'Dashboard', url: '/admin' },
        ]} />

        <PageHeader eyebrow="Command Centre" title="Dashboard" subtitle="System overview and management">
          <Link to="/admin/hotel-requests" className="btn-rose btn-shine press px-6 py-3 rounded-xl text-xs font-bold uppercase inline-flex items-center gap-2" style={{ letterSpacing: '0.18em' }}>
            Review Requests <Icon name="arrow-right" className="w-4! h-4!" />
          </Link>
        </PageHeader>

        {/* KPI row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {kpis.map(([label, value, sub, icon], i) => (
            <div key={label} className="glass hairline hover-lift card-glow group relative overflow-hidden rounded-3xl p-7 animate-fade-up" style={{ '--i': i + 2 }}>
              <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-[#A0717F]/25 blur-3xl opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative flex items-center justify-between mb-8">
                <Label>{label}</Label>
                <span className="w-10 h-10 rounded-xl btn-rose inline-flex items-center justify-center transition-transform duration-500 group-hover:rotate-6"><Icon name={icon} className="w-5! h-5!" /></span>
              </div>
              <p className="relative font-serif font-semibold text-[#EAD3CD] leading-none text-5xl sm:text-6xl"><CountUp value={value} /></p>
              <p className="relative mt-4 text-xs text-[#CFCBCA]/65">{sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Status breakdown */}
            <section className="glass hairline rounded-3xl p-7 sm:p-9 animate-fade-up" style={{ '--i': 5 }}>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] mb-7">Request Status Breakdown</h3>
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {breakdown.map(([value, label, dot, text]) => (
                  <div key={label} className="rounded-2xl p-4 sm:p-6 text-center bg-[#1A1515]/35 border border-[#EAD3CD]/8">
                    <p className={`font-serif text-4xl sm:text-5xl font-semibold ${text}`}><CountUp value={value} /></p>
                    <p className="mt-3 text-[10px] font-bold uppercase text-[#CFCBCA]/70 inline-flex items-center gap-2" style={{ letterSpacing: '0.2em' }}>
                      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />{label}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-6 h-2 rounded-full bg-[#1A1515]/50 overflow-hidden flex" role="img" aria-label={`Approval rate ${rate}%`}>
                {total > 0 && breakdown.map(([value, label, dot]) => (
                  <span key={label} className={`${dot} h-full line-grow`} style={{ width: `${(value / total) * 100}%`, '--i': 4, opacity: 0.85 }} />
                ))}
              </div>
            </section>

            {/* Recent requests */}
            <section className="glass hairline rounded-3xl overflow-hidden animate-fade-up" style={{ '--i': 6 }}>
              <div className="px-7 sm:px-9 py-6 border-b border-[#EAD3CD]/10 bg-[#1A1515]/30 flex items-center justify-between gap-4">
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD]">Recent Hotel Requests</h3>
                <Link to="/admin/hotel-requests" className="link-underline text-[10px] font-bold uppercase text-[#b58290] hover:text-[#EAD3CD] transition-colors shrink-0" style={{ letterSpacing: '0.2em' }}>View all</Link>
              </div>
              {recentRequests.length > 0 ? (
                <div className="divide-y divide-[#EAD3CD]/8 stagger">
                  {recentRequests.map((request) => (
                    <div key={request.id} className="px-7 sm:px-9 py-5 hover:bg-[#A0717F]/8 transition-colors">
                      <div className="flex justify-between items-center gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <Avatar name={request.name} />
                          <div className="min-w-0">
                            <h4 className="font-serif text-xl font-semibold text-[#EAD3CD] truncate">{request.name}</h4>
                            <p className="text-xs text-[#CFCBCA]/70 mt-0.5 truncate">
                              by <strong className="text-[#CFCBCA]">{request.owner?.name}</strong> • {fmtDate(request.created_at)}
                            </p>
                          </div>
                        </div>
                        <Pill tone={statusTone(request.status)}>{ucfirst(request.status)}</Pill>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon="building-office" title="No recent requests">Newly submitted hotels will appear here.</EmptyState>
              )}
            </section>
          </div>

          <div className="space-y-6">
            {/* Recent users */}
            <section className="glass hairline rounded-3xl p-7 sm:p-8 animate-fade-up" style={{ '--i': 5 }}>
              <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD] mb-6">Recent Users</h3>
              {systemUsers.length > 0 ? (
                <div className="space-y-1">
                  {systemUsers.slice(0, 5).map((user) => (
                    <div key={user.id} className="flex items-center gap-3 py-3 border-b border-[#EAD3CD]/8 last:border-b-0">
                      <Avatar name={user.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#EAD3CD] truncate">{user.name}</p>
                        <p className="text-xs text-[#CFCBCA]/65">{ucfirst(user.role?.slug)}</p>
                      </div>
                      <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#1A1515]/40 border border-[#EAD3CD]/10 text-[#CFCBCA]" style={{ letterSpacing: '0.1em' }}>
                        {new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#CFCBCA]/70">No users found</p>
              )}
            </section>

            {/* Quick actions */}
            <section className="glass hairline rounded-3xl p-7 sm:p-8 animate-fade-up" style={{ '--i': 6 }}>
              <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD] mb-5">Quick Actions</h3>
              <div className="space-y-3">
                <Link to="/admin/hotel-requests" className="btn-rose btn-shine press w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-sm font-semibold">
                  Review Requests
                </Link>
                <Link to="/admin/users" className="press btn-shine w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-sm font-semibold text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50 transition">
                  Manage Users
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  )
}
