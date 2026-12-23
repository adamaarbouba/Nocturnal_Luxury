import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import { Aurora, CountUp, EmptyState, ErrorState, Label, PageHeader, PageSkeleton, Pill } from './ui'

export default function HotelShow() {
  const { id } = useParams()
  const [hotel, setHotel] = useState(null)

  useEffect(() => {
    api.get(`/admin/hotels/${id}`).then((res) => setHotel(res.data.hotel)).catch(() => setHotel({ error: true }))
  }, [id])

  if (!hotel) return <Layout><Aurora /><PageSkeleton cards={3} rows={2} label="Loading hotel" /></Layout>
  if (hotel.error) return <Layout><ErrorState>Failed to load hotel.</ErrorState></Layout>

  const details = [
    ['Location', hotel.location ?? 'Not specified', 'location'],
    ['Address', hotel.address ?? 'Not specified', 'map-pin'],
    ['Email', hotel.email ?? 'N/A', 'mail'],
    ['Phone', hotel.phone ?? 'N/A', 'phone'],
  ]

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10">
        <Breadcrumbs links={[
          { label: 'Admin', url: '/admin' },
          { label: hotel.name, url: '#' },
        ]} />

        <PageHeader eyebrow="Property" title={hotel.name} subtitle={`Owner: ${hotel.owner?.name}`}>
          <Link to={`/admin/users/${hotel.owner?.id}`} className="press btn-shine inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-[11px] font-bold uppercase text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50 transition" style={{ letterSpacing: '0.2em' }}>
            View Owner <Icon name="arrow-right" className="w-4! h-4!" />
          </Link>
        </PageHeader>

        {/* Hotel stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="glass hairline hover-lift card-glow rounded-3xl p-7 animate-fade-up" style={{ '--i': 2 }}>
            <Label>Total Rooms</Label>
            <p className="font-serif text-6xl font-semibold text-[#EAD3CD] mt-5 leading-none"><CountUp value={hotel.rooms?.length ?? 0} /></p>
            <p className="text-xs text-[#CFCBCA]/65 mt-4">Available properties</p>
          </div>
          <div className="glass hairline hover-lift card-glow rounded-3xl p-7 animate-fade-up" style={{ '--i': 3 }}>
            <Label>Status</Label>
            <div className="mt-6">
              <Pill tone={hotel.verified ? 'approved' : 'pending'} pulse={!hotel.verified} className="!text-xs !px-4 !py-2">{hotel.verified ? 'Verified' : 'Pending'}</Pill>
            </div>
            <p className="text-xs text-[#CFCBCA]/65 mt-5">Verification state</p>
          </div>
          <div className="glass hairline hover-lift card-glow rounded-3xl p-7 animate-fade-up min-w-0" style={{ '--i': 4 }}>
            <Label>Contact</Label>
            <p className="font-serif text-2xl font-semibold text-[#EAD3CD] mt-5 break-words">{hotel.email ?? 'N/A'}</p>
            <p className="text-xs text-[#CFCBCA]/65 mt-3">{hotel.phone ?? 'N/A'}</p>
          </div>
        </div>

        {/* Details */}
        <section className="glass-strong hairline rounded-3xl p-7 sm:p-10 mb-8 animate-fade-up" style={{ '--i': 5 }}>
          <h3 className="divider-ornament font-serif text-2xl font-semibold text-[#EAD3CD] mb-8">Hotel Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7">
            {details.map(([label, value, icon]) => (
              <div key={label} className="flex gap-4 pb-6 border-b border-[#EAD3CD]/8 min-w-0">
                <span className="w-10 h-10 shrink-0 rounded-xl surface-raised flex items-center justify-center text-[#b58290]"><Icon name={icon} className="w-5! h-5!" /></span>
                <div className="min-w-0">
                  <Label className="mb-1.5">{label}</Label>
                  <p className="text-sm text-[#EAD3CD] break-words">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {hotel.description && (
            <div className="mt-8">
              <Label className="mb-2">Description</Label>
              <p className="text-sm sm:text-base text-[#CFCBCA] leading-relaxed">{hotel.description}</p>
            </div>
          )}
        </section>

        {/* Rooms */}
        <section className="glass hairline rounded-3xl overflow-hidden animate-fade-up" style={{ '--i': 6 }}>
          <div className="px-7 sm:px-10 py-6 border-b border-[#EAD3CD]/10 bg-[#1A1515]/30">
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD]">Room Inventory</h3>
          </div>

          {hotel.rooms?.length > 0 ? (
            <div className="scroll-x">
              <table className="w-full text-sm min-w-[32rem]">
                <thead className="bg-[#1A1515]/30">
                  <tr className="border-b border-[#EAD3CD]/10">
                    {['Room', 'Type', 'Capacity', 'Price'].map((h) => (
                      <th key={h} className="px-7 sm:px-10 py-4 text-left text-[10px] font-bold text-[#b58290] uppercase" style={{ letterSpacing: '0.22em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAD3CD]/8">
                  {hotel.rooms.map((room) => (
                    <tr key={room.id} className="hover:bg-[#A0717F]/10 transition-colors">
                      <td className="px-7 sm:px-10 py-4 font-serif text-xl font-semibold text-[#EAD3CD]">{room.room_number}</td>
                      <td className="px-7 sm:px-10 py-4 text-[#CFCBCA]">{room.room_type?.charAt(0).toUpperCase() + room.room_type?.slice(1)}</td>
                      <td className="px-7 sm:px-10 py-4 text-[#CFCBCA]">{room.capacity} guests</td>
                      <td className="px-7 sm:px-10 py-4 font-serif text-xl font-semibold text-gradient-rose">${Number(room.price_per_night).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon="home" title="No rooms available">This hotel has no rooms listed yet</EmptyState>
          )}
        </section>
      </div>
    </Layout>
  )
}
