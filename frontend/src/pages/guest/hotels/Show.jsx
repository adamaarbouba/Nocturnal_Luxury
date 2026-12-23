import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../../lib/api'
import Layout from '../../../components/Layout'
import Icon from '../../../components/Icon'
import { money } from './../fmt'
import { Ambient, Stars, EmptyState, PageSkeleton, NotFound } from '../ui'
import { HotelArt } from './Index'

const diffForHumans = (d) => {
  const days = Math.floor((Date.now() - new Date(d)) / 86400000)
  if (days < 1) return 'today'
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`
  const years = Math.floor(months / 12)
  return `${years} year${years > 1 ? 's' : ''} ago`
}

export default function GuestHotelShow() {
  const { id } = useParams()
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get(`/guest/hotels/${id}`).then(res => setData(res.data)).catch(() => setData({ error: true }))
  }, [id])

  if (!data) return <Layout><PageSkeleton variant="split" /></Layout>
  if (data.error) return <Layout><NotFound>Hotel not found.</NotFound></Layout>

  const { hotel, availableRooms = [] } = data
  const reviews = hotel.reviews ?? []
  const roomTypes = new Set(availableRooms.map(r => r.room_type)).size
  const prices = availableRooms.map(r => Number(r.price_per_night))
  const minPrice = prices.length ? Math.min(...prices) : 0
  const maxPrice = prices.length ? Math.max(...prices) : 0
  const label = 'eyebrow !text-[0.6rem] !tracking-[0.25em] !text-[#CFCBCA]/60'

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative">
          {/* Hotel Hero */}
          <div className="animate-scale-in group relative overflow-hidden rounded-[2rem] mb-12 sm:mb-14 h-[360px] sm:h-[440px] border border-[#EAD3CD]/10 vignette">
            <HotelArt hotel={hotel} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1515] via-[#1A1515]/35 to-transparent" />
            <div className="relative z-10 h-full flex flex-col items-start justify-end p-6 sm:p-12">
              <p className="eyebrow animate-fade-up mb-3" style={{ '--i': 2 }}>{hotel.city}, {hotel.country}</p>
              <h1 className="display-xl animate-fade-up !text-[clamp(2.6rem,7vw,5.5rem)] break-words max-w-full" style={{ '--i': 3 }}>{hotel.name}</h1>
              <div className="flex items-center flex-wrap gap-4 mt-5 animate-fade-up" style={{ '--i': 4 }}>
                <p className="text-[#CFCBCA] flex items-center gap-2"><Icon name="map-pin" size="sm" className="text-[#d9b0bb]" />{hotel.city}, {hotel.country}</p>
                {hotel.rating != null && (
                  <div className="glass-strong flex items-center gap-2 px-4 py-1.5 rounded-full">
                    <span className="text-[#d9b0bb]">★</span>
                    <span className="text-[#EAD3CD] font-semibold">{money(hotel.rating, 1)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Hotel Details */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-14">
            <div className="lg:col-span-2 space-y-8">
              <div className="animate-fade-up glass hairline rounded-[1.75rem] p-6 sm:p-9" style={{ '--i': 1 }}>
                <p className="eyebrow mb-3">The Story</p>
                <h2 className="display-md mb-5">About This Hotel</h2>
                <p className="text-[#EAD3CD]/90 leading-relaxed text-base sm:text-lg mb-8">{hotel.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-7 border-t border-[#EAD3CD]/10">
                  {[['Address', hotel.address, 'map-pin'], ['City', `${hotel.city}, ${hotel.country}`, 'building-office'], ['Phone', hotel.phone ?? 'N/A', 'phone'], ['Email', hotel.email ?? 'N/A', 'mail']].map(([k, v, ic]) => (
                    <div key={k} className="flex gap-3.5 min-w-0">
                      <span className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center border border-[#b58290]/30 bg-[#A0717F]/12 text-[#d9b0bb]"><Icon name={ic} size="sm" /></span>
                      <div className="min-w-0">
                        <h3 className={label}>{k}</h3>
                        <p className="text-[#EAD3CD] mt-1 break-words">{v}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Guest Reviews */}
              {reviews.length > 0 && (
                <div className="animate-fade-up glass hairline rounded-[1.75rem] p-6 sm:p-9" style={{ '--i': 2 }}>
                  <h2 className="display-md mb-7">Guest Reviews</h2>
                  <div className="space-y-5">
                    {reviews.slice(0, 8).map(review => (
                      <div key={review.id} className="border-b border-[#EAD3CD]/10 pb-5 last:border-b-0 last:pb-0">
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-serif font-semibold text-white" style={{ background: 'linear-gradient(145deg, #b58290, #4E3B46)' }}>{(review.user?.name ?? '?').charAt(0).toUpperCase()}</span>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-[#EAD3CD] truncate">{review.user?.name}</h3>
                              <p className="text-xs text-[#CFCBCA]/70">{diffForHumans(review.created_at)}</p>
                            </div>
                          </div>
                          <Stars value={review.rating} size="w-4 h-4" />
                        </div>
                        <p className="text-[#EAD3CD]/90 text-sm italic leading-relaxed">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Stats */}
            <div className="lg:col-span-1">
              <div className="animate-slide-left glass-strong hairline rounded-[1.75rem] p-6 sm:p-8 lg:sticky lg:top-24" style={{ '--i': 2 }}>
                <p className="eyebrow mb-2">At a glance</p>
                <h3 className="display-md mb-6">Room Overview</h3>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="rounded-2xl p-4 bg-[#1A1515]/35 border border-[#EAD3CD]/10">
                    <p className={label}>Available</p>
                    <p className="font-serif text-4xl font-medium text-[#EAD3CD] mt-1.5">{availableRooms.length}</p>
                  </div>
                  <div className="rounded-2xl p-4 bg-[#1A1515]/35 border border-[#EAD3CD]/10">
                    <p className={label}>Room Types</p>
                    <p className="font-serif text-4xl font-medium text-[#EAD3CD] mt-1.5">{roomTypes}</p>
                  </div>
                </div>

                {availableRooms.length > 0 && (
                  <div className="rounded-2xl p-5 border border-[#b58290]/30" style={{ background: 'linear-gradient(145deg, rgba(160,113,127,0.2), rgba(26,21,21,0.35))' }}>
                    <p className={`${label} mb-2`}>Price Range</p>
                    {minPrice === maxPrice ? (
                      <p className="font-serif text-4xl font-semibold text-gradient-rose">${money(minPrice)}<span className="text-sm font-sans font-normal text-[#CFCBCA]/70">/night</span></p>
                    ) : (
                      <p className="font-serif text-3xl font-semibold text-gradient-rose break-words">${money(minPrice)} - ${money(maxPrice)}<span className="text-sm font-sans font-normal text-[#CFCBCA]/70">/night</span></p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Available Rooms Section */}
          <section>
            <div className="mb-8">
              <p className="eyebrow mb-3">Accommodation</p>
              <h2 className="display-lg">Available Rooms</h2>
            </div>

            {availableRooms.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {availableRooms.map((room, i) => (
                  <div key={room.id}
                    className="animate-fade-up group glass hairline hover-lift card-glow rounded-[1.75rem] overflow-hidden flex flex-col" style={{ '--i': Math.min(i, 8) }}>
                    <div className="h-44 relative overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(145deg, #5a4350, #2A2729)' }}>
                      <div aria-hidden="true" className="absolute inset-0 transition-transform duration-[1000ms] group-hover:scale-125" style={{ background: 'radial-gradient(circle at 70% 20%, rgba(217,169,181,0.4), transparent 50%)' }} />
                      <Icon name="building" size="2xl" className="relative text-[#EAD3CD]/50 transition-transform duration-700 group-hover:scale-110" />
                      <span className="absolute top-4 left-4 glass-strong px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-[#EAD3CD]">Room {room.room_number}</span>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD] leading-tight">{room.room_type}</h3>
                      <p className="text-xs text-[#CFCBCA]/70 mt-1">Room {room.room_number}</p>

                      <div className="text-sm text-[#EAD3CD]/90 my-4 space-y-1.5 pb-4 border-b border-[#EAD3CD]/10 flex-1">
                        <p className="flex items-center gap-2"><Icon name="users" size="xs" className="text-[#b58290]" />Capacity: {room.capacity} {room.capacity > 1 ? 'guests' : 'guest'}</p>
                        <p className="flex items-center gap-2"><Icon name="building-office" size="xs" className="text-[#b58290]" />Floor {room.floor ?? 'N/A'}</p>
                      </div>

                      <div className="mb-5">
                        <p className={label}>Price per Night</p>
                        <p className="font-serif text-4xl font-semibold text-gradient-rose mt-1.5">${money(room.price_per_night)}</p>
                      </div>

                      <Link to={`/guest/rooms/${room.id}/book`}
                        className="btn-rose btn-shine press block text-center py-3.5 rounded-full font-bold uppercase tracking-[0.2em] text-[11px]">
                        Book Now
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon="building" title="No rooms currently available at this hotel." />
            )}
          </section>
        </div>
      </div>
    </Layout>
  )
}
