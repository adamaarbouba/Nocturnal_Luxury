import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../../lib/api'
import Layout from '../../../components/Layout'
import Icon from '../../../components/Icon'
import { limit } from './../fmt'
import { Ambient, PageHeader, EmptyState, Pager, CtaLink, Stars, CardGridSkeleton } from '../ui'

export default function GuestReviewsIndex() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState(null)

  useEffect(() => {
    setData(null)
    api.get(`/guest/reviews?${searchParams.toString()}`).then(res => setData(res.data.reviews)).catch(() => setData({ data: [] }))
  }, [searchParams])

  const goPage = (p) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', p)
    setSearchParams(params)
  }

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative">
          <PageHeader
            crumbs={[
              { label: 'Guest Dashboard', url: '/guest/dashboard' },
              { label: 'Review Gallery', url: '#' },
            ]}
            eyebrow="Perspectives" title={<>My Review <span className="text-gradient-rose">Gallery</span></>} size="xl"
            subtitle="Your curated reflections on past stays"
            actions={<CtaLink to="/guest/bookings" icon="building">Review More Stays</CtaLink>}
          />

          {!data ? (
            <div role="status" aria-label="Loading"><CardGridSkeleton count={4} cols="md:grid-cols-2" tall={false} /></div>
          ) : data.data.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                {data.data.map((review, i) => (
                  <div key={review.id} className="animate-fade-up group glass hairline hover-lift card-glow rounded-[1.75rem] overflow-hidden relative flex flex-col" style={{ '--i': Math.min(i, 8) }}>
                    <span aria-hidden="true" className="absolute top-2 right-6 font-serif text-[9rem] leading-none text-[#b58290]/10 select-none transition-colors duration-500 group-hover:text-[#b58290]/20">&rdquo;</span>

                    <div className="relative p-6 sm:p-8 flex-1 flex flex-col">
                      <div className="mb-6 space-y-1.5">
                        <p className="eyebrow !text-[0.58rem]">Establishment</p>
                        <h3 className="font-serif text-3xl font-semibold text-[#EAD3CD] leading-tight">{review.hotel?.name}</h3>
                        <p className="text-[11px] text-[#CFCBCA]/70 uppercase tracking-[0.18em]">
                          {review.hotel?.city}, {review.hotel?.country}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 mb-6">
                        <Stars value={review.rating} size="w-5 h-5" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#EAD3CD]">{review.rating}.0 Excellence</span>
                      </div>

                      <div className="mb-8 flex-1">
                        <p className="text-[#EAD3CD]/90 leading-relaxed italic font-serif text-xl pl-4 border-l-2 border-[#b58290]/40">
                          "{limit(review.comment, 150)}"
                        </p>
                      </div>

                      <div className="flex items-end justify-between gap-4 pt-5 border-t border-[#EAD3CD]/10">
                        <div className="space-y-2 min-w-0">
                          {review.room && (
                            <div className="flex items-center gap-2">
                              <Icon name="building" size="xs" className="text-[#b58290] shrink-0" />
                              <p className="text-[11px] font-medium text-[#CFCBCA] uppercase tracking-widest">
                                Room {review.room.room_number} <span className="opacity-50">({review.room.room_type})</span>
                              </p>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <Icon name="calendar" size="xs" className="text-[#b58290] shrink-0" />
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#CFCBCA]/60">
                              Published {new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                            </p>
                          </div>
                        </div>

                        <Link to={`/guest/reviews/${review.id}`} aria-label="Read review"
                          className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full glass text-[#d9b0bb] group-hover:btn-rose group-hover:text-white transition-all duration-300 group-hover:scale-110">
                          <Icon name="arrow-right" size="sm" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Pager current={data.current_page} last={data.last_page} onPage={goPage} />
            </>
          ) : (
            <EmptyState icon="star" title="Your Gallery is Empty"
              text="You have not yet contributed any reflections on your experiences. Your insights help refine the Nocturnal Luxury standard."
              action={<CtaLink to="/guest/bookings">Curate a Past Stay</CtaLink>} />
          )}
        </div>
      </div>
    </Layout>
  )
}
