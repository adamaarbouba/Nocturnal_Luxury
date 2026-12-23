import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import Alert from '../../components/Alert'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import ErrorState from '../../components/ErrorState'
import { loadErrorMessage } from '../../lib/errors'
import api from '../../lib/api'
import { money, CountUp, PageHeader, PageSkeleton } from './util'

function StatBox({ title, value, icon, note, i }) {
  return (
    <div className="group glass hairline hover-lift card-glow relative overflow-hidden rounded-3xl p-6 sm:p-7 animate-fade-up" style={{ '--i': i }}>
      <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-[#A0717F]/25 blur-3xl opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative flex items-start justify-between gap-3 mb-8">
        <span className="btn-rose inline-flex items-center justify-center w-12 h-12 rounded-xl transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105">
          <Icon name={icon} />
        </span>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-glow-pulse" /> Live
        </span>
      </div>
      <h3 className="relative font-sans text-[11px] font-semibold uppercase text-[#CFCBCA]/70 mb-2" style={{ letterSpacing: '0.22em' }}>{title}</h3>
      <p className="relative font-serif text-6xl sm:text-7xl font-semibold text-gradient-rose leading-none"><CountUp value={value} /></p>
      <p className="relative mt-5 pt-4 border-t border-[#EAD3CD]/10 text-xs text-[#CFCBCA]/65">{note}</p>
    </div>
  )
}

function ActionTile({ to, icon, title, text, badge, i }) {
  return (
    <Link to={to} className="group glass hover-lift card-glow relative overflow-hidden rounded-2xl p-6 flex items-start gap-4 animate-fade-up press" style={{ '--i': i }}>
      <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl shrink-0 bg-[#A0717F]/15 border border-[#A0717F]/30 text-[#d9a9b5] transition-all duration-500 group-hover:btn-rose group-hover:text-white group-hover:rotate-6">
        <Icon name={icon} />
      </span>
      <div className="min-w-0 flex-1">
        <h4 className="font-serif text-2xl text-[#EAD3CD] leading-tight">{title}</h4>
        <p className="text-sm text-[#CFCBCA]/80 mt-1">{text}</p>
        {badge > 0 && (
          <span className="inline-flex items-center gap-2 mt-3 px-2.5 py-1 rounded-full bg-[#A0717F]/15 border border-[#A0717F]/35 text-[10px] font-bold uppercase tracking-widest text-[#e3b9c4]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e3b9c4] animate-glow-pulse" /> {badge} Pending
          </span>
        )}
      </div>
      <Icon name="arrow-right" size="sm" className="mt-1 text-[#b58290] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500" />
    </Link>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [flash, setFlash] = useState(null)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const load = () => {
    setError(null)
    return api.get('/receptionist/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err.response?.status === 403) navigate('/staff/hotels')
        else setError(loadErrorMessage(err))
      })
  }

  useEffect(() => { load() }, [])

  if (error) return <Layout><ErrorState message={error} onRetry={load} /></Layout>
  if (!data) return <Layout><PageSkeleton stats={3} rows={2} /></Layout>

  const { hotel, todayCheckIns, todayCheckOuts, occupiedRooms, pendingRefundRequests } = data

  const handleRefund = async (id, action) => {
    try {
      const res = await api.post(`/receptionist/refund-requests/${id}/${action}`)
      setFlash({ variant: 'success', message: res.data.message })
      load()
    } catch (err) {
      setFlash({ variant: 'error', message: err.response?.data?.message ?? 'Something went wrong.' })
    }
  }

  return (
    <Layout>
      <Breadcrumbs links={[{ label: 'Receptionist Dashboard', url: '/receptionist/dashboard' }]} />

      <PageHeader eyebrow="Overview" title="Reception Atelier" subtitle={hotel?.name}>
        <Link to="/receptionist/bookings/create" className="btn-rose btn-shine press inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase" style={{ letterSpacing: '0.14em' }}>
          <Icon name="plus" size="sm" /> Create Booking
        </Link>
      </PageHeader>

      {flash && <div className="mb-6"><Alert variant={flash.variant}>{flash.message}</Alert></div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-12">
        <StatBox i={0} title="Today's Check-ins" value={todayCheckIns} icon="check" note="Arrivals expected at the desk today" />
        <StatBox i={1} title="Today's Check-outs" value={todayCheckOuts} icon="arrow-right" note="Departures to settle and release" />
        <StatBox i={2} title="Occupied Rooms" value={occupiedRooms} icon="building" note="Suites currently with guests" />
      </div>

      {pendingRefundRequests.length > 0 && (
        <section className="relative overflow-hidden rounded-3xl mb-12 p-6 sm:p-8 border border-[#b58290]/50 bg-gradient-to-br from-[#A0717F]/20 to-[#1A1515]/50 backdrop-blur-xl animate-fade-up" style={{ '--i': 3 }}>
          <div className="pointer-events-none absolute -top-10 -right-10 text-[#EAD3CD]/10 animate-float"><Icon name="sparkles" size="2xl" className="w-40 h-40" /></div>
          <div className="relative">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#d9a9b5] animate-glow-pulse" />
              <h3 className="eyebrow">Action Required</h3>
            </div>
            <h4 className="font-serif text-3xl text-[#EAD3CD] mb-6">Pending Refund Requests</h4>

            <div className="space-y-4">
              {pendingRefundRequests.map((request, idx) => (
                <div key={request.id} className="glass rounded-2xl p-5 hover:border-[#b58290]/50 transition-colors animate-slide-left" style={{ '--i': idx }}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 mb-1">
                        <span className="text-[#EAD3CD] font-bold">Booking #{request.booking_id}</span>
                        <span className="text-[#b58290]">•</span>
                        <span className="text-[#CFCBCA] text-sm">{request.booking?.user?.name}</span>
                      </div>
                      <p className="text-xs text-[#CFCBCA]/60 italic mb-3 break-words">
                        "{request.reason?.length > 60 ? request.reason.slice(0, 60) + '...' : request.reason}"
                      </p>
                      <p className="font-serif text-3xl text-gradient-rose">${money(request.amount)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => handleRefund(request.id, 'approve')}
                        className="btn-rose btn-shine press px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest rounded-full">
                        Approve
                      </button>
                      <button type="button" onClick={() => handleRefund(request.id, 'deny')}
                        className="press px-5 py-2.5 border border-[#EAD3CD]/20 text-[#CFCBCA] hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/60 text-[11px] font-bold uppercase tracking-widest rounded-full transition-colors">
                        Deny
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="mb-6 animate-fade-up" style={{ '--i': 4 }}>
        <p className="eyebrow mb-2">Capabilities</p>
        <h3 className="display-md">Front Desk Operations</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <ActionTile i={5} to="/receptionist/check-in" icon="check" title="Check-in Guest" text="Process incoming guest arrivals." badge={todayCheckIns} />
        <ActionTile i={6} to="/receptionist/check-out" icon="arrow-right" title="Check-out Guest" text="Finalize guest billings and departures." badge={todayCheckOuts} />
        <ActionTile i={7} to="/receptionist/bookings" icon="calendar" title="View Bookings" text="See current reservations and history." />
        <ActionTile i={8} to="/receptionist/bookings/create" icon="plus" title="Create Booking" text="Book rooms for walk-ins or calls." />
      </div>
    </Layout>
  )
}
