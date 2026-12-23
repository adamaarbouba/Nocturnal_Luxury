import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../../lib/api'
import Layout from '../../../components/Layout'
import Breadcrumbs from '../../../components/Breadcrumbs'
import Icon from '../../../components/Icon'
import { money, limit } from './../fmt'
import { Ambient, PageHeader, EmptyState, Pager, CardGridSkeleton } from '../ui'

// Generative cover art: no hotel photos exist, so each hotel gets a deterministic rose-toned scene.
export function HotelArt({ hotel, className = '' }) {
  const seed = (hotel.id ?? 0) * 47 + (hotel.name?.length ?? 0) * 13
  const angle = 120 + (seed % 90)
  const x = 20 + (seed % 60)
  return (
    <div className={`absolute inset-0 transition-transform duration-[1200ms] ease-out group-hover:scale-110 ${className}`}
      style={{ background: `radial-gradient(circle at ${x}% 28%, rgba(217,169,181,0.55), transparent 42%), radial-gradient(circle at ${100 - x}% 90%, rgba(234,211,205,0.14), transparent 45%), linear-gradient(${angle}deg, #A0717F 0%, #4E3B46 55%, #1A1515 100%)` }}>
      <span aria-hidden="true" className="absolute -bottom-6 -right-2 font-serif font-semibold leading-none select-none text-[9rem] text-white/10">{(hotel.name ?? '?').charAt(0)}</span>
      <div aria-hidden="true" className="absolute inset-0 opacity-25" style={{ backgroundImage: 'repeating-linear-gradient(115deg, transparent 0 22px, rgba(255,255,255,0.05) 22px 23px)' }} />
    </div>
  )
}

export default function GuestHotelsIndex() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState(null)
  const [form, setForm] = useState({
    search: searchParams.get('search') ?? '',
    city: searchParams.get('city') ?? '',
    min_price: searchParams.get('min_price') ?? '',
    max_price: searchParams.get('max_price') ?? '',
  })

  useEffect(() => {
    setData(null)
    api.get(`/guest/hotels?${searchParams.toString()}`)
      .then(res => setData(res.data))
      .catch(() => setData({ hotels: { data: [], total: 0 }, cities: [] }))
  }, [searchParams])

  const submit = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    Object.entries(form).forEach(([k, v]) => { if (v && String(v).trim() !== '') params.set(k, v) })
    setSearchParams(params)
  }

  const goPage = (p) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', p)
    setSearchParams(params)
  }

  const hotels = data?.hotels
  const cities = data?.cities ?? []
  const clear = () => { setForm({ search: '', city: '', min_price: '', max_price: '' }); setSearchParams({}) }
  const label = 'block eyebrow !text-[0.62rem] !tracking-[0.28em] mb-2.5'

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative">
          <PageHeader
            crumbs={[
              { label: 'Guest Dashboard', url: '/guest/dashboard' },
              { label: 'Destinations', url: '#' },
            ]}
            eyebrow="Explore"
            title={<>Find Your <span className="text-gradient-rose">Sanctuary</span></>}
            subtitle="Curated destinations for the discerning traveler"
            size="xl"
          />

          {/* Search and Filters Section */}
          <div className="animate-fade-up glass-strong hairline relative overflow-hidden rounded-[1.75rem] p-6 sm:p-8 lg:p-10 mb-14" style={{ '--i': 3 }}>
            <div aria-hidden="true" className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, rgba(160,113,127,0.3), transparent 70%)' }} />
            <form onSubmit={submit} className="relative">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-end">
                <div className="lg:col-span-4">
                  <label htmlFor="search" className={label}>Destination or Hotel</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Icon name="search" size="sm" className="text-[#b58290]" />
                    </div>
                    <input type="text" id="search" placeholder="Where to?" value={form.search}
                      onChange={e => setForm({ ...form, search: e.target.value })}
                      className="field !pl-12" />
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <label htmlFor="city" className={label}>Location</label>
                  <select id="city" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                    className="field cursor-pointer">
                    <option value="">Global (All Cities)</option>
                    {cities.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="lg:col-span-3 grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="min_price" className={label}>Min ($)</label>
                    <input type="number" id="min_price" placeholder="Min" min="0" value={form.min_price}
                      onChange={e => setForm({ ...form, min_price: e.target.value })} className="field" />
                  </div>
                  <div>
                    <label htmlFor="max_price" className={label}>Max ($)</label>
                    <input type="number" id="max_price" placeholder="Max" min="0" value={form.max_price}
                      onChange={e => setForm({ ...form, max_price: e.target.value })} className="field" />
                  </div>
                </div>

                <div className="lg:col-span-2 flex flex-col gap-2">
                  <button type="submit"
                    className="btn-rose btn-shine press w-full font-bold uppercase tracking-[0.2em] text-[11px] py-4 rounded-full">
                    Refine
                  </button>
                  <button type="button" onClick={clear}
                    className="link-underline self-center py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#CFCBCA] hover:text-[#EAD3CD] transition-colors">
                    Clear Filters
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Hotels Grid */}
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#EAD3CD] mb-8 flex items-center gap-4">
              <span className="w-8 h-px bg-[#b58290]" />
              Portfolio
              <span className="font-sans text-[11px] font-bold tracking-[0.2em] text-[#d9b0bb] bg-[#A0717F]/15 border border-[#A0717F]/30 px-3 py-1 rounded-full">{hotels?.total ?? 0}</span>
            </h2>

            {!data ? (
              <div role="status" aria-label="Loading"><CardGridSkeleton /></div>
            ) : hotels.data.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {hotels.data.map((hotel, i) => (
                    <Link key={hotel.id} to={`/guest/hotels/${hotel.id}`}
                      className="animate-fade-up group glass hairline hover-lift card-glow rounded-[1.75rem] overflow-hidden flex flex-col" style={{ '--i': Math.min(i, 8) }}>

                      {/* Hotel Image Box */}
                      <div className="h-60 relative overflow-hidden bg-[#383537]">
                        <HotelArt hotel={hotel} />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1515]/90 via-[#1A1515]/10 to-transparent" />

                        <div className="absolute top-4 right-4 glass-strong px-3 py-1.5 rounded-full z-20 flex items-center gap-1.5">
                          <Icon name="map-pin" size="xs" className="text-[#d9b0bb]" />
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#EAD3CD]">{hotel.city}</span>
                        </div>

                        <h3 className="absolute bottom-4 left-6 right-6 font-serif text-3xl font-semibold text-white leading-tight drop-shadow transition-transform duration-500 group-hover:-translate-y-1">{hotel.name}</h3>
                      </div>

                      {/* Hotel Info */}
                      <div className="p-6 sm:p-7 flex flex-col flex-1">
                        <p className="text-sm text-[#CFCBCA]/80 mb-6 line-clamp-2 leading-relaxed italic flex-1">
                          "{limit(hotel.description, 100)}"
                        </p>

                        <div className="pt-5 border-t border-[#EAD3CD]/10 flex justify-between items-end gap-3">
                          <div>
                            <p className="eyebrow !text-[0.58rem] !tracking-[0.25em] !text-[#CFCBCA]/55 mb-2">Availability</p>
                            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${hotel.available_rooms_count > 0
                              ? 'bg-emerald-400/10 text-emerald-300 border border-emerald-300/30'
                              : 'bg-rose-500/10 text-rose-300 border border-rose-300/30'}`}>
                              {hotel.available_rooms_count} Suites
                            </span>
                          </div>

                          <div className="text-right">
                            <p className="eyebrow !text-[0.58rem] !tracking-[0.25em] !text-[#CFCBCA]/55 mb-1">From</p>
                            {hotel.min_price ? (
                              <div className="font-serif text-3xl font-semibold text-gradient-rose leading-none">
                                ${money(hotel.min_price, 0)}<span className="text-[10px] font-sans font-normal text-[#CFCBCA]/60 uppercase tracking-widest ml-1">/night</span>
                              </div>
                            ) : (
                              <div className="text-[11px] font-bold uppercase tracking-widest text-[#CFCBCA]/50 pt-2">
                                N/A
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                <Pager current={hotels.current_page} last={hotels.last_page} onPage={goPage} />
              </>
            ) : (
              <EmptyState icon="search" title="No Destinations Found"
                text="Our current portfolio does not match your precise criteria. Consider refining your search parameters."
                action={<button type="button" onClick={clear} className="btn-rose btn-shine press rounded-full px-9 py-4 text-[11px] font-bold uppercase tracking-[0.25em]">Clear Criteria</button>} />
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
