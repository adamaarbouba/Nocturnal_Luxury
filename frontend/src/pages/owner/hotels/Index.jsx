import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../../components/Layout'
import Icon from '../../../components/Icon'
import api from '../../../lib/api'
import { CountUp, EmptyState, HotelArt, PageHeader, PageSkeleton, btnGhost, btnPrimary, btnSm } from '../ui'

// Ports resources/views/owner/hotels/index.blade.php
export default function HotelsIndex() {
  const [hotels, setHotels] = useState(null)

  useEffect(() => {
    api.get('/owner/hotels').then((res) => setHotels(res.data)).catch(() => {})
  }, [])

  if (!hotels) return <Layout><PageSkeleton rows={3} /></Layout>

  const items = hotels.data ?? []

  return (
    <Layout>
      <PageHeader
        eyebrow="Portfolio"
        title="My Hotels"
        actions={
          <>
            <Link to="/owner/hotel-requests/create" className={btnPrimary}>Add New Hotel</Link>
            <Link to="/owner/dashboard" className={btnGhost}>Back to Dashboard</Link>
          </>
        }
      />

      {items.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {items.map((hotel, i) => (
              <div key={hotel.id} className="group glass hairline hover-lift card-glow overflow-hidden rounded-[1.5rem] animate-fade-up flex flex-col" style={{ '--i': i }}>
                <HotelArt hotel={hotel} className="h-48">
                  <div className="absolute left-6 right-6 bottom-5">
                    <h3 className="font-serif text-3xl font-semibold leading-tight text-[#EAD3CD] drop-shadow break-words">{hotel.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-[#e3b9c4]">
                      <Icon name="map-pin" size="xs" className="shrink-0" />
                      {hotel.location ?? 'Location not specified'}
                    </p>
                  </div>
                </HotelArt>
                <div className="flex flex-1 flex-col p-6">
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="rounded-2xl border border-[#EAD3CD]/10 bg-[#1A1515]/35 p-4">
                      <p className="eyebrow !text-[10px] !tracking-[0.2em] !text-[#CFCBCA]/70">Total Rooms</p>
                      <p className="mt-2 font-serif text-4xl font-semibold text-gradient-rose"><CountUp value={hotel.rooms?.length ?? 0} /></p>
                    </div>
                    <div className="rounded-2xl border border-[#EAD3CD]/10 bg-[#1A1515]/35 p-4">
                      <p className="eyebrow !text-[10px] !tracking-[0.2em] !text-[#CFCBCA]/70">Bookings</p>
                      <p className="mt-2 font-serif text-4xl font-semibold text-[#EAD3CD]"><CountUp value={hotel.bookings_count ?? 0} /></p>
                    </div>
                  </div>

                  <dl className="space-y-3 mb-6 text-sm border-t border-[#EAD3CD]/10 pt-4 min-w-0">
                    {[['Email', hotel.email], ['Phone', hotel.phone], ['Address', hotel.address]].map(([k, v]) => (
                      <div key={k} className="min-w-0">
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#b58290]">{k}</dt>
                        <dd className="mt-0.5 text-[#EAD3CD] break-words">{v ?? 'N/A'}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-auto pt-4 border-t border-[#EAD3CD]/10 flex gap-2">
                    <Link to={`/owner/hotels/${hotel.id}`} className={`${btnSm} flex-1 border border-[#EAD3CD]/20 text-[#EAD3CD] hover:border-[#b58290]/60 hover:bg-[#EAD3CD]/10 transition`}>
                      View
                    </Link>
                    <Link to={`/owner/hotels/${hotel.id}/manage`} className={`${btnSm} btn-rose btn-shine flex-1`}>
                      Manage
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* ponytail: pagination controls omitted, add Table-style pager if owners exceed 10 hotels often */}
        </>
      ) : (
        <EmptyState
          mark="H"
          title="No Hotels Yet"
          text="You haven't added any hotels to your portfolio yet. Start by submitting a hotel request."
          action="Request New Hotel"
          to="/owner/hotel-requests/create"
        />
      )}
    </Layout>
  )
}
