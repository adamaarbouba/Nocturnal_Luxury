import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../../lib/api'
import Layout from '../../../components/Layout'
import { Ambient, PageHeader, PageSkeleton, NotFound } from '../ui'

const statusLabels = { 1: 'Substandard', 2: 'Balanced', 3: 'Distinguished', 4: 'Curated', 5: 'Exquisite' }

export default function GuestReviewsCreate() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get(`/guest/bookings/${id}/review`).then(res => {
      if (res.data.existingReviewId) {
        navigate(`/guest/reviews/${res.data.existingReviewId}`)
        return
      }
      setBooking(res.data.booking)
    }).catch(() => setBooking(false))
  }, [id])

  if (booking === null) return <Layout><PageSkeleton variant="split" /></Layout>
  if (booking === false) return <Layout><NotFound>Booking not found.</NotFound></Layout>

  const submit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})
    try {
      const res = await api.post(`/guest/bookings/${id}/review`, { rating, comment })
      navigate(`/guest/reviews/${res.data.review.id}`)
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
    } finally {
      setSubmitting(false)
    }
  }

  const displayed = hoverRating || rating

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative">
          <PageHeader
            crumbs={[
              { label: 'My Bookings', url: '/guest/bookings' },
              { label: 'Curate Your Experience', url: '#' },
            ]}
            eyebrow="Perspective"
            title={<>Curate Your <span className="text-gradient-rose">Stay Experience</span></>}
            subtitle={<>Refine the standards of luxury at <span className="text-[#EAD3CD] font-semibold">{booking.hotel?.name}</span> through your unique lens.</>}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-24 animate-slide-left" style={{ '--i': 3 }}>
              <div className="glass-strong hairline p-7 sm:p-8 rounded-[1.75rem] space-y-6">
                <div>
                  <p className="eyebrow !text-[0.6rem] mb-2">Reservation Details</p>
                  <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD]">{booking.hotel?.name}</h3>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-[#EAD3CD]/10">
                  <div className="space-y-1">
                    <p className="eyebrow !text-[0.56rem] !text-[#CFCBCA]/55">Booking ID</p>
                    <p className="text-sm text-[#EAD3CD]">#{booking.id}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="eyebrow !text-[0.56rem] !text-[#CFCBCA]/55">Period</p>
                    <p className="text-sm text-[#EAD3CD]">
                      {new Date(booking.check_in_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })} to {new Date(booking.check_out_date).toLocaleDateString('en-US', { day: '2-digit', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <form onSubmit={submit} className="space-y-12">
                <section className="space-y-6 animate-fade-up" style={{ '--i': 3 }}>
                  <div className="flex items-center gap-4">
                    <span className="w-8 h-px bg-[#b58290]"></span>
                    <h2 className="font-serif text-2xl font-semibold text-[#EAD3CD]">Overall Impression</h2>
                  </div>

                  <div className="glass hairline relative overflow-hidden p-8 sm:p-12 rounded-[1.75rem] transition-all duration-500 hover:border-[#b58290]/40">
                    <div aria-hidden="true" className="absolute inset-0 transition-opacity duration-700" style={{ opacity: displayed / 5, background: 'radial-gradient(ellipse at 50% 40%, rgba(160,113,127,0.35), transparent 65%)' }} />
                    <div className="relative flex flex-col items-center gap-7">
                      <div className="flex gap-1 sm:gap-3" role="radiogroup" aria-label="Rating">
                        {[1, 2, 3, 4, 5].map(i => (
                          <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} star${i > 1 ? 's' : ''}`}
                            onMouseEnter={() => setHoverRating(i)}
                            onMouseLeave={() => setHoverRating(0)}
                            onFocus={() => setHoverRating(i)}
                            onBlur={() => setHoverRating(0)}
                            onClick={() => setRating(i)}
                            className="press p-1 transition-transform duration-300 hover:scale-125 hover:-rotate-6">
                            <svg
                              className={`w-10 h-10 sm:w-14 sm:h-14 pointer-events-none transition-all duration-500 ${i <= displayed ? 'scale-110' : ''}`}
                              viewBox="0 0 24 24" strokeWidth="1.3" strokeLinejoin="round"
                              fill={i <= displayed ? '#c98c9c' : 'transparent'}
                              stroke={i <= displayed ? '#f0cdd5' : 'rgba(234,211,205,0.3)'}
                              style={i <= displayed ? { filter: 'drop-shadow(0 0 14px rgba(217,169,181,0.65))' } : undefined}
                            >
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                          </button>
                        ))}
                      </div>
                      <div key={displayed} className={`font-serif italic text-3xl sm:text-4xl ${displayed ? 'text-gradient-rose animate-fade-up' : 'text-[#EAD3CD]/40'}`}>
                        {statusLabels[displayed] ?? 'Select Rating'}
                      </div>
                    </div>
                  </div>
                  {errors.rating && <p className="animate-fade-up text-sm text-rose-300 italic">{errors.rating[0]}</p>}
                </section>

                <section className="space-y-6 animate-fade-up" style={{ '--i': 4 }}>
                  <div className="flex items-center gap-4">
                    <span className="w-8 h-px bg-[#b58290]"></span>
                    <h2 className="font-serif text-2xl font-semibold text-[#EAD3CD]">Detailed Feedback</h2>
                  </div>

                  <div className="space-y-3">
                    <textarea rows={8} maxLength={1000} value={comment} onChange={e => setComment(e.target.value)}
                      placeholder="Reflect on the nuances of your journey..."
                      className="field !rounded-[1.5rem] !p-6 sm:!p-8 !text-base sm:!text-lg leading-relaxed" />
                    <div className="flex justify-between items-center gap-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#CFCBCA]/50">
                      <span>{comment.length} / 1000 characters</span>
                      {errors.comment && <span className="text-rose-300 normal-case tracking-normal text-xs">{errors.comment[0]}</span>}
                    </div>
                    <div className="h-0.5 rounded-full bg-[#EAD3CD]/10 overflow-hidden"><div className="h-full transition-all duration-300" style={{ width: `${comment.length / 10}%`, background: 'var(--rose-gold)' }} /></div>
                  </div>
                </section>

                <div className="pt-2 flex flex-col sm:flex-row items-center gap-6 animate-fade-up" style={{ '--i': 5 }}>
                  <button type="submit" disabled={submitting}
                    className="btn-rose btn-shine press w-full sm:w-auto font-bold uppercase tracking-[0.3em] text-[11px] px-14 py-5 rounded-full disabled:opacity-60 flex items-center justify-center gap-2">
                    {submitting && <span className="spinner" aria-hidden="true" />}
                    {submitting ? 'Submitting…' : 'Submit Review'}
                  </button>
                  <Link to="/guest/bookings"
                    className="link-underline text-[11px] font-bold uppercase tracking-[0.3em] text-[#CFCBCA] hover:text-[#EAD3CD] transition-colors">
                    Cancel
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
