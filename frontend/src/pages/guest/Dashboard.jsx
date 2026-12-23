import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../lib/api'
import Layout from '../../components/Layout'
import Icon from '../../components/Icon'
import { money, fmtDate, ucfirst } from './fmt'
import { Ambient, PageHeader, Section, EmptyState, CtaLink, PageSkeleton } from './ui'

const statusTone = (status) =>
  status === 'pending' ? 'bg-[#A0717F]/20 text-[#e3b9c4] border-[#A0717F]/50'
    : status === 'confirmed' || status === 'checked_in' ? 'bg-emerald-400/10 text-emerald-300 border-emerald-300/30'
      : status === 'cancelled' ? 'bg-rose-500/10 text-rose-300 border-rose-300/30'
        : 'bg-[#EAD3CD]/8 text-[#CFCBCA] border-[#EAD3CD]/20'

function BookingCard({ booking, past, i = 0 }) {
  const firstRoom = booking.booking_items?.[0]?.room
  return (
    <div className="animate-fade-up glass hairline hover-lift card-glow rounded-2xl p-5 sm:p-6" style={{ '--i': i }}>
      <div className="flex justify-between items-start gap-3 mb-4">
        <div className="min-w-0">
          <h4 className="font-serif text-xl sm:text-2xl font-semibold text-[#EAD3CD] leading-tight">{booking.hotel?.name ?? 'Unknown Hotel'}</h4>
          {firstRoom && <p className="text-xs uppercase tracking-[0.18em] mt-1.5 text-[#CFCBCA]/70">Room {firstRoom.room_number}</p>}
        </div>
        <span className={`shrink-0 inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${statusTone(booking.status)}`}>
          {ucfirst(booking.status)}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm mb-4 text-[#CFCBCA] rounded-xl bg-[#1A1515]/30 border border-[#EAD3CD]/8 p-3">
        <p><span className="block text-[10px] uppercase tracking-[0.18em] text-[#CFCBCA]/55 mb-0.5">Check-in</span><strong className="text-[#EAD3CD] font-semibold">{fmtDate(booking.check_in_date)}</strong></p>
        <p><span className="block text-[10px] uppercase tracking-[0.18em] text-[#CFCBCA]/55 mb-0.5">Check-out</span><strong className="text-[#EAD3CD] font-semibold">{fmtDate(booking.check_out_date)}</strong></p>
      </div>
      <div className="flex justify-between items-center">
        <p className="font-serif text-2xl font-semibold text-gradient-rose">${money(booking.total_amount)}</p>
        {past && (booking.status === 'completed' || booking.status === 'checked_out') && (
          <Link to={`/guest/bookings/${booking.id}/review`} className="link-underline text-sm text-[#d9b0bb] hover:text-[#EAD3CD] transition-colors">Leave Review →</Link>
        )}
      </div>
    </div>
  )
}

const stats = [
  ['Current Bookings', 'currentBookingsCount', 'calendar'],
  ['Past Stays', 'pastBookingsCount', 'building'],
  ['Reviews', 'reviewsCount', 'star'],
]

const actions = [
  ['/guest/hotels', 'Search Hotels', 'Browse and book hotels', 'search'],
  ['/guest/bookings', 'My Bookings', 'View current and past bookings', 'clipboard-check'],
  ['/guest/reviews', 'My Reviews', 'Leave and view your reviews', 'sparkles'],
]

export default function GuestDashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/guest/dashboard').then(res => setData(res.data)).catch(() => setData({ error: true }))
  }, [])

  if (!data) return <Layout><PageSkeleton variant="grid" /></Layout>

  const { currentBookingsCount = 0, pastBookingsCount = 0, reviewsCount = 0, currentBookings = [], pastBookings = [] } = data
  const values = { currentBookingsCount, pastBookingsCount, reviewsCount }

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative">
          <PageHeader eyebrow="Experience" title={<>Guest <span className="text-gradient-rose">Atelier</span></>} size="xl" />

          {/* Guest Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-14">
            {stats.map(([label, key, icon], i) => (
              <div key={key} className="animate-fade-up glass hairline hover-lift card-glow relative overflow-hidden rounded-[1.5rem] p-6 sm:p-7" style={{ '--i': i + 2 }}>
                <div aria-hidden="true" className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-60" style={{ background: 'radial-gradient(circle, rgba(160,113,127,0.3), transparent 70%)' }} />
                <div className="relative flex items-start justify-between">
                  <div>
                    <h3 className="eyebrow !tracking-[0.25em]">{label}</h3>
                    <p className="font-serif text-6xl sm:text-7xl font-medium mt-3 leading-none text-[#EAD3CD]">{values[key]}</p>
                  </div>
                  <span className="w-11 h-11 rounded-full flex items-center justify-center border border-[#b58290]/35 bg-[#A0717F]/15 text-[#d9b0bb]"><Icon name={icon} size="sm" /></span>
                </div>
              </div>
            ))}
          </div>

          {/* Guest Functions */}
          <Section title="Quick Actions">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {actions.map(([to, title, text, icon], i) => (
                <Link key={to} to={to} className="animate-fade-up group glass hairline hover-lift card-glow rounded-2xl p-6 flex items-center gap-4" style={{ '--i': i + 4 }}>
                  <span className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center text-white btn-rose"><Icon name={icon} size="sm" /></span>
                  <span className="min-w-0 flex-1">
                    <h4 className="font-serif text-xl font-semibold text-[#EAD3CD]">{title}</h4>
                    <p className="text-sm mt-0.5 text-[#CFCBCA]/75">{text}</p>
                  </span>
                  <Icon name="arrow-right" size="sm" className="text-[#b58290] transition-transform duration-500 group-hover:translate-x-1.5" />
                </Link>
              ))}
            </div>
          </Section>

          {/* Current Bookings */}
          <Section title="Current Bookings">
            {currentBookings.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {currentBookings.map((b, i) => <BookingCard key={b.id} booking={b} i={i} />)}
              </div>
            ) : (
              <EmptyState icon="calendar" title="No current bookings"
                text={<>You have no current bookings. <Link to="/guest/hotels" className="link-underline text-[#d9b0bb]">Search hotels</Link> to make a booking.</>} />
            )}
          </Section>

          {/* Past Stays */}
          <Section title="Past Stays">
            {pastBookings.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {pastBookings.map((b, i) => <BookingCard key={b.id} booking={b} past i={i} />)}
              </div>
            ) : (
              <EmptyState icon="building" title="No past stays yet" text="No past stays yet. Your booking history will appear here." />
            )}
          </Section>
        </div>
      </div>
    </Layout>
  )
}
