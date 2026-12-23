import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import ErrorState from '../../components/ErrorState'
import { loadErrorMessage } from '../../lib/errors'
import { money, fmtDate, StatusBadge, PayBadge, Pagination, CountUp, PageHeader, PageSkeleton, EmptyState, BackLink, GuestCell, Label } from './util'

const filters = { pending: 'Pending', checked_in: 'Checked In', checked_out: 'Checked Out', cancelled: 'Cancelled' }

function Tile({ to, active, label, value, tone, i }) {
  return (
    <Link to={to} className={`group glass hairline hover-lift card-glow press relative overflow-hidden rounded-3xl p-6 animate-fade-up ${active ? 'ring-1 ring-[#b58290] bg-[#A0717F]/10' : ''}`} style={{ '--i': i }}>
      <div className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#A0717F]/20 blur-3xl" />
      <div className="relative flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase text-[#CFCBCA]/70" style={{ letterSpacing: '0.2em' }}>{label}</h3>
        {active && <span className="w-2 h-2 rounded-full bg-[#d9a9b5] animate-glow-pulse" />}
      </div>
      <p className={`relative font-serif text-5xl font-semibold mt-3 ${tone}`}><CountUp value={value} /></p>
    </Link>
  )
}

// Context-aware quick action for a booking.
function QuickAction({ booking }) {
  const base = 'btn-rose btn-shine press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest'
  if (booking.status === 'pending' || booking.status === 'confirmed')
    return <Link to={`/receptionist/check-in/${booking.id}`} className={base}>Check-In</Link>
  if (booking.status === 'checked_in')
    return <Link to={`/receptionist/check-out/${booking.id}`} className={base}>Check-Out</Link>
  return null
}

export default function BookingsIndex() {
  const { status } = useParams()
  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)

  const [error, setError] = useState(null)

  const load = useCallback(() => {
    const url = status ? `/receptionist/bookings/status/${status}` : '/receptionist/bookings'
    setError(null)
    api.get(`${url}?page=${page}`).then((res) => setData(res.data)).catch((err) => setError(loadErrorMessage(err)))
  }, [status, page])

  useEffect(() => { load() }, [load])

  useEffect(() => { setPage(1) }, [status])

  if (error) return <Layout><ErrorState message={error} onRetry={load} /></Layout>
  if (!data) return <Layout><PageSkeleton stats={3} rows={4} /></Layout>

  const { bookings, hotel, pendingBookings, checkedInBookings, checkedOutBookings } = data
  const list = bookings.data ?? []
  const pill = (active) => `press px-5 py-2.5 rounded-full text-[11px] font-semibold uppercase transition-all duration-300 ${active ? 'btn-rose' : 'bg-[#EAD3CD]/5 text-[#CFCBCA] border border-[#EAD3CD]/12 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50'}`

  return (
    <Layout>
      <Breadcrumbs links={[
        { label: 'Receptionist Dashboard', url: '/receptionist/dashboard' },
        { label: 'Bookings', url: '#' },
      ]} />

      <PageHeader eyebrow={hotel.name} title="Booking Management">
        <Link to="/receptionist/bookings/create" className="btn-rose btn-shine press inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase" style={{ letterSpacing: '0.14em' }}>
          <Icon name="plus" size="sm" /> Create Booking
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        <Tile i={0} to="/receptionist/bookings" active={!status} label="Pending Bookings" value={pendingBookings} tone="text-[#EAD3CD]" />
        <Tile i={1} to="/receptionist/bookings/status/checked_in" active={status === 'checked_in'} label="Checked In" value={checkedInBookings} tone="text-emerald-300" />
        <Tile i={2} to="/receptionist/bookings/status/checked_out" active={status === 'checked_out'} label="Checked Out" value={checkedOutBookings ?? 0} tone="text-violet-300" />
      </div>

      <div className="mb-8 flex flex-wrap gap-3 animate-fade-up" style={{ '--i': 3 }}>
        <Link to="/receptionist/bookings" className={pill(!status)} style={{ letterSpacing: '0.1em' }}>All Bookings</Link>
        {Object.entries(filters).map(([val, label]) => (
          <Link key={val} to={`/receptionist/bookings/status/${val}`} className={pill(status === val)} style={{ letterSpacing: '0.1em' }}>{label}</Link>
        ))}
      </div>

      {list.length > 0 ? (
        <>
          {/* Mobile/Tablet cards */}
          <div className="block xl:hidden space-y-5">
            {list.map((booking, idx) => (
              <div key={booking.id} className="glass hairline hover-lift card-glow rounded-3xl p-5 sm:p-6 animate-fade-up" style={{ '--i': Math.min(idx, 8) }}>
                <div className="flex justify-between items-start gap-3 mb-5 pb-5 border-b border-[#EAD3CD]/10">
                  <GuestCell user={booking.user} />
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <StatusBadge status={booking.status} />
                    <PayBadge status={booking.payment_status} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div>
                    <Label>Stay Duration</Label>
                    <p className="text-sm font-semibold text-[#EAD3CD]">
                      {fmtDate(booking.check_in_date)} <span className="text-[#b58290]">→</span> {fmtDate(booking.check_out_date)}
                    </p>
                  </div>
                  <div>
                    <Label>Units Reserved</Label>
                    <p className="text-sm font-semibold text-[#EAD3CD]">
                      {booking.booking_items.length} {booking.booking_items.length === 1 ? 'room' : 'rooms'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap justify-between items-center gap-4 pt-5 border-t border-[#EAD3CD]/10">
                  <div>
                    <Label>Total Due</Label>
                    <p className="font-serif text-3xl text-gradient-rose leading-none">${money(booking.total_amount)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <QuickAction booking={booking} />
                    <Link to={`/receptionist/bookings/${booking.id}`} className="press px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest text-[#EAD3CD] border border-[#b58290]/60 hover:bg-[#A0717F] hover:text-white transition-colors">
                      View Folio
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden xl:block glass hairline rounded-3xl overflow-hidden animate-fade-up">
            <div className="scroll-x">
              <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-[#1A1515]/40 border-b border-[#EAD3CD]/10">
                  <tr>
                    {['Guest Profile', 'Check-In', 'Check-Out', 'Rooms', 'Amount Due', 'Status', 'Ledger', 'Action'].map((h) => (
                      <th key={h} className="px-4 py-5 text-[10px] font-semibold uppercase text-[#b58290]" style={{ letterSpacing: "0.14em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAD3CD]/8">
                  {list.map((booking, idx) => (
                    <tr key={booking.id} className="group transition-colors duration-300 hover:bg-[#A0717F]/10 animate-fade-up" style={{ '--i': Math.min(idx, 10) }}>
                      <td className="px-4 py-4"><GuestCell user={booking.user} /></td>
                      <td className="px-4 py-4 text-sm font-semibold text-[#CFCBCA]">{fmtDate(booking.check_in_date)}</td>
                      <td className="px-4 py-4 text-sm font-semibold text-[#CFCBCA]">{fmtDate(booking.check_out_date)}</td>
                      <td className="px-4 py-4 text-sm text-[#CFCBCA]">
                        {booking.booking_items.length} {booking.booking_items.length === 1 ? 'room' : 'rooms'}
                      </td>
                      <td className="px-4 py-4"><span className="font-serif text-2xl text-gradient-rose">${money(booking.total_amount)}</span></td>
                      <td className="px-4 py-4"><StatusBadge status={booking.status} /></td>
                      <td className="px-4 py-4"><PayBadge status={booking.payment_status} /></td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <QuickAction booking={booking} />
                          <Link to={`/receptionist/bookings/${booking.id}`} className="press inline-flex items-center gap-1 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest text-[#EAD3CD] border border-[#b58290]/60 hover:bg-[#A0717F] hover:text-white transition-colors">
                            Open <Icon name="arrow-right" size="xs" className="transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination meta={bookings} onPage={setPage} />
        </>
      ) : (
        <EmptyState icon="calendar" action={<Link to="/receptionist/bookings/create" className="btn-rose btn-shine press inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase" style={{ letterSpacing: '0.14em' }}><Icon name="plus" size="sm" /> Create Booking</Link>}>
          No bookings found{status ? ` with status: ${status.replace('_', ' ')}` : ''}.
        </EmptyState>
      )}

      <div className="mt-10"><BackLink to="/receptionist/dashboard">Back to Dashboard</BackLink></div>
    </Layout>
  )
}
