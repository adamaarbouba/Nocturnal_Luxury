import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../../lib/api'
import Layout from '../../../components/Layout'
import Icon from '../../../components/Icon'
import { money, fmtDate, nightsBetween, ucfirst } from './../fmt'
import { Ambient, PageSkeleton, NotFound } from '../ui'

export default function GuestBookingsConfirmation() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)

  useEffect(() => {
    api.get(`/guest/bookings/${id}/confirmation`).then(res => setBooking(res.data.booking)).catch(() => setBooking(false))
  }, [id])

  if (booking === null) return <Layout><PageSkeleton variant="split" /></Layout>
  if (booking === false) return <Layout><NotFound>Booking not found.</NotFound></Layout>

  const firstItem = booking.booking_items?.[0]
  const room = firstItem?.room
  const nights = nightsBetween(booking.check_in_date, booking.check_out_date)
  const pricePerNight = firstItem?.price_per_night ?? 0
  const k = 'eyebrow !text-[0.58rem] !tracking-[0.25em] !text-[#CFCBCA]/55 mb-1'

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative max-w-3xl mx-auto">
          {/* Celebratory check */}
          <div className="text-center mb-10 sm:mb-12">
            <div className="relative mx-auto w-28 h-28 mb-7 animate-scale-in">
              <span aria-hidden="true" className="animate-glow-pulse absolute inset-0 rounded-full" />
              <span aria-hidden="true" className="animate-spin-slow absolute -inset-2 rounded-full opacity-80" style={{ background: 'conic-gradient(from 0deg, #d9a9b5, transparent 40%, #c99a86, transparent 80%, #d9a9b5)' }} />
              <span className="relative w-full h-full rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(145deg, #b58290, #4E3B46)', boxShadow: 'inset 0 0 0 4px #2A2729, 0 20px 50px -10px rgba(160,113,127,0.7)' }}>
                <svg viewBox="0 0 52 52" className="w-14 h-14" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M13 27l9 9 18-20" style={{ strokeDasharray: 48, animation: 'nl-draw 0.9s 0.5s var(--ease-out-expo) both' }} />
                </svg>
              </span>
            </div>
            <style>{`@keyframes nl-draw { from { stroke-dashoffset: 48; } to { stroke-dashoffset: 0; } } @media (prefers-reduced-motion: reduce) { [style*="nl-draw"] { animation: none !important; } }`}</style>
            <p className="eyebrow animate-fade-up mb-3" style={{ '--i': 3 }}>Reservation #{booking.id}</p>
            <h1 className="display-lg animate-fade-up" style={{ '--i': 4 }}>Booking <span className="text-gradient-rose">Details</span></h1>
            <p className="animate-fade-up mt-3 text-[#CFCBCA]/70 text-sm" style={{ '--i': 5 }}>{booking.hotel?.name}</p>
          </div>

          {/* Booking Details Card */}
          <div className="animate-fade-up glass hairline rounded-[1.75rem] p-6 sm:p-9 mb-6" style={{ '--i': 5 }}>
            <h3 className="display-md mb-7">Booking Details</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h4 className="eyebrow mb-4">Hotel & Room</h4>
                <div className="space-y-4">
                  <div>
                    <p className={k}>Hotel</p>
                    <p className="font-serif text-2xl font-semibold text-[#EAD3CD] leading-tight">{booking.hotel?.name}</p>
                  </div>
                  {room && (
                    <>
                      <div>
                        <p className={k}>Room Number</p>
                        <p className="text-[#EAD3CD]">{room.room_number} ({room.room_type})</p>
                      </div>
                      <div>
                        <p className={k}>Capacity</p>
                        <p className="text-[#EAD3CD]">{room.capacity} Guests</p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <h4 className="eyebrow mb-4">Stay Dates</h4>
                <div className="space-y-4">
                  <div>
                    <p className={k}>Check-in</p>
                    <p className="font-serif text-2xl font-semibold text-[#EAD3CD]">{fmtDate(booking.check_in_date)}</p>
                  </div>
                  <div>
                    <p className={k}>Check-out</p>
                    <p className="font-serif text-2xl font-semibold text-[#EAD3CD]">{fmtDate(booking.check_out_date)}</p>
                  </div>
                  <div>
                    <p className={k}>Duration</p>
                    <p className="text-[#EAD3CD]">{nights} nights</p>
                  </div>
                </div>
              </div>
            </div>

            {booking.special_requests && (
              <div className="mt-8 pt-7 border-t border-[#EAD3CD]/10">
                <h4 className="eyebrow mb-3">Special Requests</h4>
                <p className="text-[#EAD3CD]/90 italic border-l-2 border-[#b58290]/50 pl-4">{booking.special_requests}</p>
              </div>
            )}
          </div>

          {/* Cost Breakdown */}
          <div className="animate-fade-up glass-strong hairline rounded-[1.75rem] p-6 sm:p-9 mb-6" style={{ '--i': 6 }}>
            <h3 className="display-md mb-6">Cost Breakdown</h3>

            <div className="space-y-3 pb-5 border-b border-dashed border-[#EAD3CD]/20">
              <div className="flex justify-between gap-4">
                <span className="text-[#CFCBCA]">{nights} nights × ${money(pricePerNight)}/night</span>
                <span className="font-semibold text-[#EAD3CD]">${money(booking.total_amount)}</span>
              </div>
            </div>

            <div className="flex justify-between items-end gap-4 pt-5">
              <span className="eyebrow !text-[#EAD3CD]">Total Amount</span>
              <span className="font-serif text-5xl font-semibold text-gradient-rose leading-none">${money(booking.total_amount)}</span>
            </div>
          </div>

          {/* Status Card */}
          <div className="animate-fade-up relative overflow-hidden rounded-[1.5rem] p-6 sm:p-7 mb-8 border border-[#b58290]/40" style={{ '--i': 7, background: 'linear-gradient(145deg, rgba(160,113,127,0.2), rgba(26,21,21,0.45))' }}>
            <h4 className="eyebrow mb-3">Booking Status</h4>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-amber-400/10 text-amber-300 border border-amber-300/30">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-glow-pulse" />
                {ucfirst(booking.status)}
              </span>
            </div>
            <p className="text-[#CFCBCA] text-sm leading-relaxed">Your booking is currently <strong className="text-[#EAD3CD]">pending</strong>. You need to complete
              the payment to confirm your reservation.</p>
          </div>

          <div className="animate-fade-up flex flex-col sm:flex-row gap-4" style={{ '--i': 8 }}>
            <Link to={`/guest/bookings/${booking.id}/payment`}
              className="btn-rose btn-shine press flex-1 rounded-full px-6 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-center">
              Make Payment
            </Link>
            <Link to="/guest/hotels"
              className="press btn-shine flex-1 rounded-full px-6 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-center text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  )
}
