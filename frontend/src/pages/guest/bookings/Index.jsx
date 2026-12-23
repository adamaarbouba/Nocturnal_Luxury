import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../../lib/api'
import Layout from '../../../components/Layout'
import Breadcrumbs from '../../../components/Breadcrumbs'
import Icon from '../../../components/Icon'
import { money, fmtDate, nightsBetween } from './../fmt'
import { Ambient, PageHeader, Section, EmptyState, CtaLink, PageSkeleton } from '../ui'

const statusBadge = (status) => {
  const map = {
    pending: 'bg-amber-400/10 text-amber-300 border-amber-300/30',
    confirmed: 'bg-emerald-400/10 text-emerald-300 border-emerald-300/30',
    checked_in: 'bg-sky-400/10 text-sky-300 border-sky-300/30',
  }
  return map[status] ?? ''
}

const paymentBadge = (status) => {
  const map = {
    pending: 'bg-orange-400/10 text-orange-300 border-orange-300/30',
    paid: 'bg-emerald-400/10 text-emerald-300 border-emerald-300/30',
    partial: 'bg-amber-400/10 text-amber-300 border-amber-300/30',
    refunded: 'bg-[#EAD3CD]/8 text-[#CFCBCA] border-[#EAD3CD]/20',
  }
  return map[status] ?? ''
}

export default function GuestBookingsIndex() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/guest/bookings').then(res => setData(res.data)).catch(() => setData({ currentBookings: [], pastBookings: [] }))
  }, [])

  if (!data) return <Layout><PageSkeleton variant="list" /></Layout>

  const { currentBookings = [], pastBookings = [] } = data
  const k = 'eyebrow !text-[0.58rem] !tracking-[0.25em] mb-1.5'
  const dim = 'text-[10px] uppercase tracking-[0.18em] text-[#CFCBCA]/55'
  const ghost = 'press btn-shine w-full text-center px-6 py-3.5 rounded-full text-[11px] font-bold uppercase tracking-[0.18em] text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50'

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative">
          <PageHeader
            crumbs={[
              { label: 'Guest Dashboard', url: '/guest/dashboard' },
              { label: 'My Itinerary', url: '#' },
            ]}
            eyebrow="Reservations" title={<>My <span className="text-gradient-rose">Itinerary</span></>} size="xl"
            subtitle="Your upcoming escapes and past journeys"
            actions={<CtaLink to="/guest/hotels" icon="building">Reserve New Stay</CtaLink>}
          />

          {/* Current Bookings Section */}
          <Section title="Current & Upcoming" count={currentBookings.length}>
            {currentBookings.length > 0 ? (
              <div className="grid grid-cols-1 gap-6">
                {currentBookings.map((booking, idx) => {
                  const room = booking.booking_items?.[0]?.room
                  const nights = nightsBetween(booking.check_in_date, booking.check_out_date)
                  const remaining = booking.remaining_balance ?? 0
                  return (
                    <div key={booking.id} className="animate-fade-up group glass hairline hover-lift card-glow rounded-[1.75rem] overflow-hidden relative" style={{ '--i': Math.min(idx, 6) }}>
                      <div aria-hidden="true" className="absolute -top-16 -right-16 w-52 h-52 rounded-full blur-3xl opacity-50 transition-opacity duration-500 group-hover:opacity-90" style={{ background: 'radial-gradient(circle, rgba(160,113,127,0.4), transparent 70%)' }} />

                      <div className="relative p-6 sm:p-8 lg:p-10">
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-0">
                          <div className="space-y-4 border-b lg:border-b-0 lg:border-r border-[#EAD3CD]/10 pb-6 lg:pb-0 lg:pr-6">
                            <div>
                              <p className={k}>Establishment</p>
                              <h3 className="font-serif text-3xl font-semibold text-[#EAD3CD] leading-tight">{booking.hotel?.name}</h3>
                              {booking.hotel?.city && <p className={`${dim} mt-1.5`}>{booking.hotel.city}</p>}
                            </div>
                            {room && (
                              <div className="pt-2">
                                <p className={k}>Accommodation</p>
                                <p className="text-sm font-semibold text-[#EAD3CD]">Room {room.room_number}</p>
                                <p className={`${dim} mt-1`}>{room.room_type}</p>
                              </div>
                            )}
                          </div>

                          <div className="border-b lg:border-b-0 lg:border-r border-[#EAD3CD]/10 pb-6 lg:pb-0 lg:px-6 flex flex-col justify-center">
                            <p className={`${k} mb-4`}>Journey</p>
                            <div className="relative pl-5 space-y-4 border-l border-dashed border-[#b58290]/50">
                              <span aria-hidden="true" className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-[#b58290]" />
                              <span aria-hidden="true" className="absolute -left-[5px] bottom-1 w-2.5 h-2.5 rounded-full border border-[#b58290] bg-[#2A2729]" />
                              <div>
                                <p className={dim}>Arrival</p>
                                <p className="text-sm font-semibold text-[#EAD3CD]">{fmtDate(booking.check_in_date)}</p>
                              </div>
                              <div>
                                <p className={dim}>Departure</p>
                                <p className="text-sm font-semibold text-[#EAD3CD]">{fmtDate(booking.check_out_date)}</p>
                              </div>
                            </div>
                            <div className="inline-block self-start mt-4 px-3 py-1 bg-[#A0717F]/15 border border-[#A0717F]/30 rounded-full text-[10px] uppercase tracking-widest text-[#e3b9c4] font-bold">
                              {nights} Nights Duration
                            </div>
                          </div>

                          <div className="space-y-6 pb-6 lg:pb-0 lg:px-6 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[#EAD3CD]/10">
                            <div>
                              <p className={k}>Investment</p>
                              <p className="font-serif text-4xl font-semibold text-gradient-rose leading-none">${money(booking.total_amount)}</p>
                            </div>

                            <div className="space-y-3">
                              <div>
                                <p className={`${dim} mb-1`}>Reservation Status</p>
                                <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${statusBadge(booking.status)}`}>
                                  {booking.status.replace(/_/g, ' ')}
                                </span>
                              </div>
                              <div>
                                <p className={`${dim} mb-1`}>Ledger Status</p>
                                <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${paymentBadge(booking.payment_status)}`}>
                                  {booking.payment_status}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col justify-center gap-3 lg:pl-6">
                            <Link to={`/guest/bookings/${booking.id}/confirmation`} className={ghost}>
                              View Dossier
                            </Link>

                            {remaining > 0 ? (
                              <Link to={`/guest/bookings/${booking.id}/payment`}
                                className="btn-rose btn-shine press w-full text-center text-[11px] font-bold uppercase tracking-[0.18em] px-6 py-3.5 rounded-full">
                                Settle Balance
                              </Link>
                            ) : (
                              <Link to={`/guest/bookings/${booking.id}/payment`}
                                className="press w-full text-center px-6 py-3.5 rounded-full border border-[#A0717F] text-[#d9b0bb] hover:bg-[#A0717F] hover:text-white transition-all duration-300 text-[11px] font-bold uppercase tracking-[0.18em]">
                                Manage Ledger
                              </Link>
                            )}
                          </div>
                        </div>

                        {booking.special_requests && (
                          <div className="mt-8 pt-6 border-t border-[#EAD3CD]/10">
                            <p className={`${k} mb-2`}>Special Concierge Requests</p>
                            <p className="text-[#CFCBCA] text-sm italic border-l-2 border-[#b58290]/40 pl-4">"{booking.special_requests}"</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <EmptyState icon="calendar" title="No Current Itineraries"
                text="Your upcoming calendar is clear. Embark on a new journey of luxury."
                action={<CtaLink to="/guest/hotels">Explore Destinations</CtaLink>} />
            )}
          </Section>

          {/* Past Bookings Section */}
          <Section title="Historical Stays" count={pastBookings.length}>
            {pastBookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pastBookings.map((booking, idx) => {
                  const nights = nightsBetween(booking.check_in_date, booking.check_out_date)
                  const isDone = booking.status === 'completed' || booking.status === 'checked_out'
                  return (
                    <div key={booking.id} className="animate-fade-up group glass hairline hover-lift card-glow rounded-[1.75rem] p-6 sm:p-8 flex flex-col relative overflow-hidden" style={{ '--i': Math.min(idx, 6) }}>
                      <div className="flex-1 space-y-6 relative">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD] mb-1 leading-tight">{booking.hotel?.name}</h3>
                          {booking.hotel?.city && <p className={dim}>{booking.hotel.city}</p>}
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex justify-between items-center gap-3 text-sm">
                            <span className={dim}>Duration</span>
                            <span className="font-medium text-[#EAD3CD] text-right">{fmtDate(booking.check_in_date, { month: 'short', year: 'numeric' })} ({nights} Nights)</span>
                          </div>
                          <div className="flex justify-between items-center gap-3 text-sm">
                            <span className={dim}>Status</span>
                            <span className={`text-[10px] font-bold uppercase tracking-widest ${isDone ? 'text-[#d9b0bb]' : booking.status === 'cancelled' ? 'text-rose-300' : 'text-[#CFCBCA]'}`}>
                              {booking.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-7 pt-6 border-t border-[#EAD3CD]/10 flex flex-col gap-3 relative">
                        <Link to={`/guest/bookings/${booking.id}/confirmation`} className={ghost}>
                          Review Receipt
                        </Link>
                        {isDone && (
                          <Link to={`/guest/bookings/${booking.id}/review`}
                            className="btn-rose btn-shine press w-full text-center px-4 py-3.5 rounded-full text-[11px] font-bold uppercase tracking-[0.18em] flex items-center justify-center gap-2">
                            <Icon name="star" size="xs" />
                            Share Reflections
                          </Link>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <EmptyState icon="clipboard-check" title="Nothing here yet" text="Your historical ledger is currently unwritten." />
            )}
          </Section>
        </div>
      </div>
    </Layout>
  )
}
