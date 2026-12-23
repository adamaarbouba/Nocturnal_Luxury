import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import { Bar, CountUp, HotelArt, PageSkeleton, Panel, Ring, btnGhost, btnPrimary, btnSm } from './ui'

const roomStates = [
  ['Available', 'available', '#7fd1a8'],
  ['Occupied', 'occupied', '#d9a9b5'],
  ['Cleaning', 'cleaning', '#8fb8d8'],
  ['Inspection', 'inspection', '#c7a8e0'],
  ['Maintenance', 'maintenance', '#e8b86d'],
  ['Disabled', 'disabled', '#8a8486'],
]

// Ports resources/views/owner/dashboard.blade.php
export default function Dashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/owner/dashboard').then((res) => setData(res.data)).catch(() => {})
  }, [])

  if (!data) return <Layout><PageSkeleton rows={3} /></Layout>

  const { stats, recentHotels, hotelRequests } = data
  const counts = stats.roomStatusCounts
  const totalForMix = roomStates.reduce((sum, [, k]) => sum + (Number(counts[k]) || 0), 0) || 1

  const headline = [
    ['Total Hotels', stats.totalHotels, 'Hotels owned by you', 'building'],
    ['Total Rooms', stats.totalRooms, 'Across all hotels', 'home'],
    ['Total Bookings', stats.totalBookings, 'Active and completed', 'calendar'],
  ]

  return (
    <Layout>
      <Breadcrumbs links={[{ label: 'Owner Dashboard', url: '/owner/dashboard' }]} />

      {/* Hero */}
      <section className="relative mb-10 overflow-hidden rounded-[2rem] glass-strong hairline px-6 py-10 sm:px-12 sm:py-14 vignette">
        <div className="animate-aurora pointer-events-none absolute -top-24 -right-16 h-80 w-80 rounded-full bg-[#A0717F]/35 blur-3xl" />
        <div className="animate-aurora pointer-events-none absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-[#EAD3CD]/10 blur-3xl" style={{ animationDelay: '-6s' }} />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <p className="eyebrow animate-fade-up">Command Centre</p>
            <h1 className="display-xl mt-3 animate-fade-up" style={{ '--i': 1, fontSize: 'clamp(2.6rem, 7vw, 5.5rem)' }}>
              Your <span className="text-gradient-rose italic">Portfolio</span>
            </h1>
            <p className="mt-4 max-w-xl text-[#CFCBCA]/85 leading-relaxed animate-fade-up" style={{ '--i': 2 }}>
              Every property, room and request at a glance.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 animate-fade-up" style={{ '--i': 3 }}>
            <Link to="/owner/hotel-requests/create" className={btnPrimary}>Request New Hotel</Link>
            <Link to="/owner/hotels" className={btnGhost}>Your Hotels</Link>
          </div>
        </div>
      </section>

      {/* Statistics Cards Section */}
      <div id="stats-section" className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        {headline.map(([label, value, foot, icon], i) => (
          <div key={label} className="glass hairline hover-lift card-glow group relative overflow-hidden rounded-[1.5rem] p-7 animate-fade-up" style={{ '--i': i }}>
            <div className="pointer-events-none absolute -top-14 -right-14 h-44 w-44 rounded-full bg-[#A0717F]/25 blur-3xl transition-opacity duration-500 group-hover:opacity-100 opacity-60" />
            <div className="relative flex items-start justify-between">
              <p className="eyebrow !text-[#CFCBCA]/70">{label}</p>
              <span className="btn-rose inline-flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-500 group-hover:rotate-6">
                <Icon name={icon} size="sm" />
              </span>
            </div>
            <p className="relative mt-6 font-serif text-6xl sm:text-7xl font-semibold leading-none text-gradient-rose">
              <CountUp value={value} />
            </p>
            <p className="relative mt-4 text-xs text-[#CFCBCA]/70">{foot}</p>
          </div>
        ))}
      </div>

      {/* Room Status Breakdown Section */}
      <div id="room-status-section" className="mb-10">
        <Panel eyebrow="Live Inventory" title="Room Status Overview" i={1}>
          <div className="mb-8 flex h-3 w-full overflow-hidden rounded-full bg-[#1A1515]/60" aria-hidden="true">
            {roomStates.map(([, key, color], i) => (
              <div key={key} className="line-grow h-full" style={{ width: `${((Number(counts[key]) || 0) / totalForMix) * 100}%`, background: color, '--i': i, opacity: 0.9 }} />
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {roomStates.map(([label, key, color], i) => (
              <div key={key} className="animate-scale-in rounded-2xl border border-[#EAD3CD]/10 bg-[#1A1515]/35 p-5 transition hover:border-[#b58290]/40" style={{ '--i': i }}>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CFCBCA]/80">{label}</h4>
                </div>
                <p className="mt-3 font-serif text-4xl font-semibold text-[#EAD3CD]"><CountUp value={counts[key]} /></p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Hotel Requests Status Section */}
      <div id="requests-section" className="mb-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {[
            ['Pending Requests', hotelRequests.pending, '#d9a9b5', true],
            ['Approved Requests', hotelRequests.approved, '#7fd1a8', false],
            ['Rejected Requests', hotelRequests.rejected, '#e08a96', false],
          ].map(([label, value, color, hot], i) => (
            <div key={label} className="glass hairline hover-lift card-glow relative overflow-hidden rounded-[1.5rem] p-6 animate-fade-up" style={{ '--i': i }}>
              <span className="absolute left-0 top-6 bottom-6 w-1 rounded-r-full" style={{ background: color }} />
              <div className="flex items-center justify-between pl-3">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CFCBCA]/80">{label}</h3>
                {hot && value > 0 && <span className="animate-glow-pulse h-2.5 w-2.5 rounded-full bg-[#d9a9b5]" />}
              </div>
              <p className="mt-3 pl-3 font-serif text-5xl font-semibold text-[#EAD3CD]"><CountUp value={value} /></p>
              <Link to="/owner/hotel-requests" className="link-underline mt-4 ml-3 text-xs font-semibold text-[#b58290] hover:text-[#EAD3CD] transition-colors">View Details →</Link>
            </div>
          ))}
        </div>

        {/* Quick Action Button */}
        <div className="glass hairline relative overflow-hidden rounded-[1.5rem] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 animate-fade-up" style={{ '--i': 2 }}>
          <div className="pointer-events-none absolute -left-10 top-0 h-full w-60 bg-[#A0717F]/15 blur-3xl" />
          <div className="relative">
            <h4 className="font-serif text-2xl font-semibold text-[#EAD3CD]">Ready to add a new hotel?</h4>
            <p className="mt-1 text-sm text-[#CFCBCA]/85">Submit a hotel request to expand your portfolio</p>
          </div>
          <Link to="/owner/hotel-requests/create" className={`${btnPrimary} relative shrink-0`}>Request New Hotel</Link>
        </div>

        {/* Maintenance Quick Action */}
        {(counts.maintenance > 0 || counts.cleaning > 0) && (
          <div className="glass relative overflow-hidden rounded-[1.5rem] border-amber-300/20 p-6 sm:p-8 mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-5 animate-fade-up" style={{ '--i': 3 }}>
            <span className="absolute left-0 top-0 bottom-0 w-1 bg-amber-300/80" />
            <div>
              <h4 className="font-serif text-2xl font-semibold text-[#EAD3CD]">Room Maintenance Needed</h4>
              <p className="mt-1 text-sm text-[#CFCBCA]/85">
                {counts.maintenance} rooms in maintenance, {counts.cleaning} in cleaning
              </p>
            </div>
            <Link to="/owner/maintenance" className={`${btnGhost} shrink-0`}>View Maintenance</Link>
          </div>
        )}
      </div>

      {/* Occupancy Rate Chart Section */}
      {/* ponytail: Chart.js not installed in the SPA — same data as CSS bars, add chart.js if interactivity is ever needed */}
      {recentHotels.length > 0 && (
        <div id="occupancy-chart-section" className="mb-10">
          <Panel eyebrow="Performance" title="Hotel Occupancy Rates" i={1}>
            <div className="space-y-6">
              {recentHotels.map((hotel, i) => (
                <div key={hotel.id}>
                  <div className="mb-2 flex items-baseline justify-between gap-4 text-sm">
                    <span className="font-medium text-[#CFCBCA] truncate">{hotel.name}</span>
                    <span className="font-serif text-2xl font-semibold text-[#EAD3CD]"><CountUp value={hotel.occupancy_rate} suffix="%" /></span>
                  </div>
                  <Bar pct={hotel.occupancy_rate} i={i} className="!h-3" />
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {/* Recent Hotels Section */}
      <div id="hotels-section">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Properties</p>
            <h2 className="display-md mt-2">Your Hotels</h2>
          </div>
          <Link to="/owner/hotels" className="link-underline text-sm font-semibold text-[#b58290] hover:text-[#EAD3CD] transition-colors">View All →</Link>
        </div>

        {recentHotels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentHotels.map((hotel, i) => (
              <div key={hotel.id} className="group glass hairline hover-lift card-glow overflow-hidden rounded-[1.5rem] animate-fade-up" style={{ '--i': i }}>
                <HotelArt hotel={hotel} className="h-40">
                  <div className="absolute left-5 right-5 bottom-4 flex items-end justify-between gap-3">
                    <h4 className="font-serif text-2xl font-semibold leading-tight text-[#EAD3CD] drop-shadow">{hotel.name}</h4>
                  </div>
                </HotelArt>
                <div className="p-6">
                  <div className="flex items-center gap-5">
                    <div className="relative">
                      <Ring pct={hotel.occupancy_rate} />
                      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-[#EAD3CD]">{hotel.occupancy_rate}%</span>
                    </div>
                    <div className="space-y-1 text-sm text-[#CFCBCA] min-w-0">
                      <p className="flex items-center gap-1.5 truncate"><Icon name="map-pin" size="xs" className="text-[#b58290] shrink-0" /><span className="sr-only">Location:</span> {hotel.location}</p>
                      <p><span className="text-[#EAD3CD]">Total Rooms:</span> {hotel.rooms}</p>
                      <p><span className="text-[#EAD3CD]">Active Bookings:</span> {hotel.bookings}</p>
                      <p className="text-[#b58290]">Occupancy Rate</p>
                    </div>
                  </div>
                  <div className="mt-6 flex gap-2">
                    <Link to={`/owner/hotels/${hotel.id}`} className={`${btnSm} flex-1 border border-[#EAD3CD]/20 text-[#EAD3CD] hover:border-[#b58290]/60 hover:bg-[#EAD3CD]/10 transition`}>View</Link>
                    <Link to={`/owner/hotels/${hotel.id}/manage`} className={`${btnSm} btn-rose btn-shine flex-1`}>Manage</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass rounded-[1.5rem] p-10 text-center text-[#CFCBCA]">No hotels found. Submit a hotel request to get started.</div>
        )}
      </div>
    </Layout>
  )
}
