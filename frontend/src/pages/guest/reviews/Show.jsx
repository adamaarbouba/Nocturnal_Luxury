import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../../lib/api'
import Layout from '../../../components/Layout'
import Icon from '../../../components/Icon'
import { fmtDate } from './../fmt'
import { Ambient, PageHeader, Stars, PageSkeleton, NotFound, CtaLink } from '../ui'

export default function GuestReviewsShow() {
  const { id } = useParams()
  const [review, setReview] = useState(null)

  useEffect(() => {
    api.get(`/guest/reviews/${id}`).then(res => setReview(res.data.review)).catch(() => setReview(false))
  }, [id])

  if (review === null) return <Layout><PageSkeleton variant="split" /></Layout>
  if (review === false) return <Layout><NotFound>Review not found.</NotFound></Layout>

  const booking = review.booking
  const k = 'eyebrow !text-[0.58rem] !tracking-[0.22em] !text-[#CFCBCA]/60'

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative max-w-5xl mx-auto">
          <div className="mb-8">
            <PageHeader
              crumbs={[
                { label: 'My Reviews', url: '/guest/reviews' },
                { label: 'Review Details', url: '#' },
              ]}
              eyebrow="Reflections" title={review.hotel?.name} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 order-2 lg:order-1 animate-slide-left" style={{ '--i': 3 }}>
              <div className="glass-strong hairline p-7 sm:p-8 rounded-[1.75rem] space-y-8 lg:sticky lg:top-24">
                <header className="space-y-2">
                  <p className="eyebrow !text-[0.6rem]">Establishment</p>
                  <h2 className="font-serif text-3xl font-semibold text-[#EAD3CD] leading-tight">{review.hotel?.name}</h2>
                  <p className="text-[11px] text-[#CFCBCA]/70 uppercase tracking-[0.18em]">{review.hotel?.city}, {review.hotel?.country}</p>
                </header>

                <div className="space-y-5 pt-6 border-t border-[#EAD3CD]/10">
                  <div className="flex justify-between items-center gap-3">
                    <span className={k}>Reservation</span>
                    <span className="text-sm font-medium text-[#EAD3CD]">#{review.booking_id}</span>
                  </div>
                  <div className="flex justify-between items-center gap-3">
                    <span className={k}>Stay Period</span>
                    <span className="text-sm font-medium text-[#EAD3CD] text-right">{fmtDate(booking?.check_in_date, { month: 'short', day: '2-digit' })} to {fmtDate(booking?.check_out_date, { day: '2-digit', year: 'numeric' })}</span>
                  </div>
                  <div className="flex justify-between items-center gap-3">
                    <span className={k}>Status</span>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${booking?.status === 'completed'
                      ? 'bg-emerald-400/10 text-emerald-300 border-emerald-300/30'
                      : 'bg-[#EAD3CD]/8 text-[#CFCBCA] border-[#EAD3CD]/20'}`}>
                      {booking?.status}
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#1A1515]/35 border border-[#EAD3CD]/10 space-y-3">
                  <p className={k}>Room Segment</p>
                  {review.room ? (
                    <div className="flex items-center gap-3">
                      <Icon name="building" size="sm" className="text-[#b58290]" />
                      <p className="text-sm text-[#EAD3CD] font-medium">Room {review.room.room_number} ({review.room.room_type})</p>
                    </div>
                  ) : (
                    <p className="text-sm text-[#CFCBCA] italic">Not specified</p>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-8 order-1 lg:order-2">
              <div className="animate-fade-up glass hairline p-7 sm:p-10 lg:p-12 rounded-[2rem] relative overflow-hidden" style={{ '--i': 3 }}>
                <div aria-hidden="true" className="absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, rgba(160,113,127,0.35), transparent 70%)' }} />
                <div className="absolute top-6 right-6 opacity-10 pointer-events-none">
                  <Icon name="sparkles" size="2xl" className="text-[#d9b0bb]" />
                </div>

                <div className="relative space-y-10">
                  <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <p className="eyebrow">Reflections</p>
                      <h2 className="display-md !text-4xl">Overall Impression</h2>
                    </div>
                    <div className="flex flex-col sm:items-end gap-2">
                      <Stars value={review.rating} size="w-7 h-7" />
                      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#CFCBCA]/70">{review.rating} / 5 Excellence</p>
                    </div>
                  </header>

                  <div className="space-y-6">
                    <p className="text-2xl lg:text-3xl font-serif italic text-[#EAD3CD] leading-relaxed relative pl-6 sm:pl-10 break-words">
                      <span className="absolute left-0 -top-3 text-6xl sm:text-7xl text-[#b58290]/30 font-serif leading-none">&ldquo;</span>
                      {review.comment}
                      <span className="text-5xl text-[#b58290]/30 font-serif inline-block translate-y-3 ml-1 leading-none">&rdquo;</span>
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#CFCBCA]/45">Narrative Published on {fmtDate(review.created_at)}</p>
                  </div>
                </div>
              </div>

              <div className="animate-fade-up flex flex-col sm:flex-row items-stretch sm:items-center gap-4" style={{ '--i': 5 }}>
                <CtaLink to="/guest/reviews">Return to Gallery</CtaLink>
                <CtaLink to="/guest/bookings" variant="ghost">Manage Bookings</CtaLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
