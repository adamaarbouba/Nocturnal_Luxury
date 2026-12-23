import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../lib/api'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import Icon from '../../components/Icon'

const Stars = ({ rating }) => (
  <>
    {[1, 2, 3, 4, 5].map(i => (
      <span key={i} style={i <= rating ? {} : { opacity: 0.3 }}>★</span>
    ))}
  </>
)

const limit = (str, len) => (str && str.length > len ? str.slice(0, len).trimEnd() + '...' : str)
const plural = (word, n) => (n === 1 ? word : word + 's')

const Heading = ({ eyebrow, children, className = '' }) => (
  <div className={className}>
    <p className="eyebrow mb-4 animate-fade-up">{eyebrow}</p>
    <h2 className="display-lg animate-fade-up" style={{ '--i': 1 }}>{children}</h2>
    <div className="line-grow mt-6 h-px w-24" style={{ '--i': 3, background: 'var(--rose-gold)' }} />
  </div>
)

const stats = [
  ['12+', 'Curated ateliers'],
  ['4.9', 'Average guest rating'],
  ['24/7', 'Private concierge'],
  ['98%', 'Guests who return'],
]

const amenities = [
  ['Suites', 'Quiet rooms dressed in Egyptian cotton, brushed brass and Italian marble.', 'M3 10V7a2 2 0 012-2h14a2 2 0 012 2v3M3 10h18M3 10v7m18-7v7M3 17h18M7 10V8m10 2V8', 'linear-gradient(150deg,#6a4b58,#2b2227)'],
  ['Dining', 'Candlelit tables and seasonal menus served without hurry.', 'M6 3v7a2 2 0 002 2v9m0-18v7m4-7v7a2 2 0 01-2 2M17 3c-2 2-3 5-3 8h3v10', 'linear-gradient(150deg,#7a5360,#34292e)'],
  ['Wellness', 'Thermal rooms, slow rituals and acoustics tuned for deep rest.', 'M12 21c-4-3-7-6-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 4-3 7-7 10z', 'linear-gradient(150deg,#5d4350,#241d22)'],
  ['Concierge', 'One discreet message away, any hour, anywhere in the collection.', 'M12 6v6l4 2m5-2a9 9 0 11-18 0 9 9 0 0118 0z', 'linear-gradient(150deg,#855a69,#3a2c33)'],
]

const rolesInfo = [
  ['Guests', 'user', 'Discover ateliers, book suites and share your stay.'],
  ['Owners', 'building', 'Oversee hotels, rooms, revenue and your team in one place.'],
  ['Front Desk', 'phone', 'Check guests in and out and keep every booking in flow.'],
  ['Cleaners', 'sparkles', 'Clear task lists so every suite is ready before arrival.'],
  ['Inspectors', 'clipboard-check', 'Verify standards room by room with simple reports.'],
]

const Field = ({ label, icon, children }) => (
  <label className="block space-y-2 group">
    <span className="text-[10px] font-semibold uppercase text-[#CFCBCA]/60" style={{ letterSpacing: '0.2em' }}>{label}</span>
    <span className="field flex items-center gap-2.5 !py-3 focus-within:!border-[#b58290] focus-within:!shadow-[0_0_0_4px_rgba(160,113,127,0.18)]">
      <Icon name={icon} size="sm" className="text-[#b58290] shrink-0" />
      {children}
    </span>
  </label>
)

// Ports welcome.blade.php (layouts/guest: full-width, no container)
export default function Welcome() {
  const navigate = useNavigate()
  const [hotels, setHotels] = useState([])
  const [reviews, setReviews] = useState([])
  const [search, setSearch] = useState({ city: '', min_price: '', max_price: '' })

  useEffect(() => {
    api.get('/public/home')
      .then(res => {
        setHotels(res.data.hotels)
        setReviews(res.data.reviews)
      })
      .catch(() => {})
  }, [])

  const submitSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(search)) {
      if (value && String(value).trim() !== '') params.append(key, value)
    }
    navigate('/guest/hotels' + (params.toString() ? '?' + params.toString() : ''))
  }

  const inputCls = 'bg-transparent text-sm w-full outline-none text-[#EAD3CD] placeholder:text-[#CFCBCA]/40 min-w-0'

  return (
    <div className="font-sans text-[#CFCBCA] antialiased overflow-x-clip">
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative vignette">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="animate-aurora absolute -top-40 -right-32 w-[44rem] h-[44rem] rounded-full blur-3xl opacity-70 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(181,130,144,0.55), transparent 65%)' }} />
          <div className="animate-aurora absolute top-1/3 -left-48 w-[38rem] h-[38rem] rounded-full blur-3xl opacity-50 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(234,211,205,0.25), transparent 65%)', animationDelay: '-6s' }} />
          <div className="animate-aurora absolute bottom-0 left-1/3 w-[30rem] h-[30rem] rounded-full blur-3xl opacity-50 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(26,21,21,0.7), transparent 65%)', animationDelay: '-12s' }} />
          <div className="absolute inset-0 pointer-events-none opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(rgba(234,211,205,1) 1px, transparent 1px), linear-gradient(90deg, rgba(234,211,205,1) 1px, transparent 1px)', backgroundSize: '72px 72px', maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 20%, transparent 70%)' }} />
          <div className="animate-spin-slow absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[46rem] h-[46rem] max-w-[160vw] rounded-full border border-[#EAD3CD]/[0.06] pointer-events-none" />
          <div className="animate-spin-slow absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] max-w-[120vw] rounded-full border border-[#b58290]/[0.12] pointer-events-none" style={{ animationDirection: 'reverse' }} />

          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 relative z-10">
            {/* Hero copy */}
            <div className="text-center pt-20 sm:pt-28 lg:pt-36 pb-16 max-w-5xl mx-auto">
              <p className="eyebrow mb-8 animate-fade-up inline-flex items-center gap-3">
                <span className="hidden sm:block w-10 h-px bg-[#b58290]/60" />
                An Atelier of Nocturnal Luxury
                <span className="hidden sm:block w-10 h-px bg-[#b58290]/60" />
              </p>
              <h1 className="display-xl mb-8 animate-fade-up" style={{ '--i': 1 }}>
                Experience Elevated<br />
                Hospitality At<br />
                <em className="text-gradient-rose pr-3">NIVADA</em>
              </h1>
              <p className="text-base lg:text-lg leading-relaxed max-w-2xl mx-auto mb-10 text-[#CFCBCA]/90 animate-fade-up" style={{ '--i': 3 }}>
                Indulge in sophisticated spaces, world-class service, and unforgettable stays crafted for modern luxury
                travelers. Where the architecture of silence meets the poetry of comfort.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up" style={{ '--i': 4 }}>
                <Link to="/guest/hotels"
                  className="btn-rose btn-shine press animate-glow-pulse inline-flex items-center gap-3 font-semibold uppercase rounded-full px-10 py-4 text-sm"
                  style={{ letterSpacing: '0.14em' }}>
                  Reserve Your Escape
                  <Icon name="arrow-right" size="sm" />
                </Link>
                <Link to="/register" className="link-underline text-xs font-semibold uppercase text-[#EAD3CD] py-3" style={{ letterSpacing: '0.18em' }}>
                  Create an account
                </Link>
              </div>
            </div>

            {/* Search card */}
            <div className="relative -mb-10 lg:-mb-14 animate-fade-up" style={{ '--i': 6 }}>
              <div className="absolute inset-x-8 -bottom-6 h-16 rounded-full bg-[#A0717F]/30 blur-2xl pointer-events-none" />
              <form onSubmit={submitSearch} className="glass-strong hairline relative rounded-3xl p-5 lg:p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <Field label="Destination" icon="map-pin">
                    <input type="text" placeholder="Explore All Ateliers" value={search.city}
                      onChange={e => setSearch({ ...search, city: e.target.value })} className={inputCls} />
                  </Field>

                  {[['Min Price', 'min_price', '$0'], ['Max Price', 'max_price', '$999']].map(([label, name, placeholder]) => (
                    <Field key={name} label={label} icon="sparkles">
                      <input type="number" placeholder={placeholder} min="0" value={search[name]}
                        onChange={e => setSearch({ ...search, [name]: e.target.value })} className={inputCls} />
                    </Field>
                  ))}

                  <button type="submit"
                    className="btn-rose btn-shine press font-semibold uppercase rounded-xl px-6 py-4 text-sm flex items-center justify-center gap-2"
                    style={{ letterSpacing: '0.12em' }}>
                    Search Atelier
                    <Icon name="arrow-right" size="sm" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* Stats / social proof */}
        <section className="relative pt-24 lg:pt-32 pb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px rounded-3xl overflow-hidden border border-[#EAD3CD]/10 bg-[#EAD3CD]/10 stagger">
              {stats.map(([n, l]) => (
                <div key={l} className="bg-[#3d303a]/90 backdrop-blur p-6 sm:p-8 text-center transition-colors duration-500 hover:bg-[#4a3a45]">
                  <p className="font-serif text-5xl sm:text-6xl font-medium text-gradient-rose leading-none">{n}</p>
                  <p className="mt-3 text-[10px] sm:text-[11px] uppercase text-[#CFCBCA]/70" style={{ letterSpacing: '0.2em' }}>{l}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Amenities showcase */}
        <section className="relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 py-20 lg:py-28">
            <Heading eyebrow="The Atelier Offering" className="mb-14">Rooms, rituals<br />and <em className="text-gradient-rose">refinement</em></Heading>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger">
              {amenities.map(([name, text, path, bg]) => (
                <article key={name} className="group relative overflow-hidden rounded-3xl min-h-[22rem] flex flex-col justify-end p-7 border border-[#EAD3CD]/10 hover-lift card-glow" style={{ background: bg }}>
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700" style={{ background: 'radial-gradient(circle at 30% 20%, rgba(217,169,181,0.35), transparent 60%)' }} />
                  <svg className="absolute top-7 right-7 w-20 h-20 text-[#EAD3CD]/20 transition-all duration-700 group-hover:text-[#EAD3CD]/50 group-hover:scale-110 group-hover:-rotate-6" fill="none" stroke="currentColor" strokeWidth="0.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={path} /></svg>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1515]/80 via-transparent to-transparent" />
                  <div className="relative">
                    <h3 className="font-serif text-3xl font-semibold text-[#EAD3CD]">{name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#CFCBCA]/80 max-w-[17rem]">{text}</p>
                    <span className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase text-[#d9a9b5] transition-all duration-500 group-hover:gap-4" style={{ letterSpacing: '0.2em' }}>Discover <Icon name="arrow-right" size="xs" /></span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Featured hotels */}
        {hotels.length > 0 && (
          <section className="relative border-t border-[#EAD3CD]/10 bg-[#1A1515]/25">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 py-20 lg:py-28">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
                <Heading eyebrow="Curated Destinations">Portfolios of Rare<br />Splendor</Heading>
                <Link to="/guest/hotels"
                  className="text-sm font-medium uppercase flex items-center gap-2 shrink-0 transition-colors duration-300 group text-[#CFCBCA]/70 hover:text-[#EAD3CD]"
                  style={{ letterSpacing: '0.14em' }}>
                  <span className="link-underline">View Entire Collection</span>
                  <Icon name="arrow-right" size="sm" className="transition-transform duration-300 group-hover:translate-x-1.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-7 stagger">
                {hotels.map(hotel => (
                  <div key={hotel.id}
                    className="group glass hairline rounded-3xl overflow-hidden hover-lift card-glow">
                    <div className="relative overflow-hidden h-60 bg-[#2E2530]">
                      <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out group-hover:scale-110" style={{ background: 'radial-gradient(circle at 70% 20%, rgba(181,130,144,0.45), transparent 55%), linear-gradient(150deg, #6a4b58, #2b2227)' }} />
                      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #383537, transparent 65%)', opacity: 0.85 }}></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Icon name="building-office" className="!w-20 !h-20 text-[#EAD3CD]/20 transition-all duration-700 group-hover:text-[#EAD3CD]/40 group-hover:-translate-y-1" style={{ strokeWidth: 1 }} />
                      </div>
                      <div className="absolute top-4 left-4 rounded-full px-3.5 py-1.5 bg-[#1A1515]/55 backdrop-blur-md border border-[#EAD3CD]/10">
                        <span className="text-xs font-medium text-[#EAD3CD]">
                          {hotel.city}{hotel.country ? ', ' + hotel.country : ''}
                        </span>
                      </div>
                      {hotel.occupation_rate > 0 && (
                        <div className="btn-rose absolute top-4 right-4 rounded-full px-3.5 py-1.5">
                          <span className="text-xs font-semibold">{Math.round(hotel.occupation_rate)}% Booked</span>
                        </div>
                      )}
                    </div>

                    <div className="p-6 sm:p-7 space-y-3">
                      <h3 className="font-serif text-3xl font-semibold text-[#EAD3CD] leading-tight">
                        {hotel.name}
                      </h3>
                      {hotel.description && (
                        <p className="text-sm leading-relaxed text-[#CFCBCA]/70">
                          {limit(hotel.description, 100)}
                        </p>
                      )}
                      <div className="flex items-center gap-3">
                        {hotel.review_count > 0 ? (
                          <>
                            <div className="flex items-center gap-1 text-sm text-[#d9a9b5]">
                              <Stars rating={Math.round(hotel.avg_rating)} />
                            </div>
                            <span className="text-xs text-[#CFCBCA]/50">
                              {Number(hotel.avg_rating).toFixed(1)} ({hotel.review_count} {plural('review', hotel.review_count)})
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-[#CFCBCA]/50">No reviews yet</span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EAD3CD]/10">
                        <div>
                          <span className="text-xs text-[#CFCBCA]/50">
                            {hotel.room_count} {plural('room', hotel.room_count)}
                          </span>
                          {hotel.min_price != null && (
                            <p className="font-serif font-semibold text-3xl text-gradient-rose leading-tight">
                              ${Math.round(hotel.min_price).toLocaleString()}
                              {hotel.max_price != null && hotel.max_price !== hotel.min_price && (
                                <span className="font-sans text-sm font-normal text-[#CFCBCA]/50" style={{ WebkitTextFillColor: 'initial' }}>
                                  {' '}– ${Math.round(hotel.max_price).toLocaleString()}
                                </span>
                              )}
                              <span className="font-sans text-sm font-normal text-[#CFCBCA]/50" style={{ WebkitTextFillColor: 'initial' }}> / night</span>
                            </p>
                          )}
                        </div>
                        <Link to={`/guest/hotels/${hotel.id}`}
                          className="press btn-shine text-xs font-semibold uppercase rounded-full px-5 py-2.5 text-[#EAD3CD] border border-[#b58290]/60 hover:bg-[#A0717F] hover:border-[#A0717F] hover:text-white transition-all duration-300"
                          style={{ letterSpacing: '0.12em' }}>
                          View Hotel
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* One platform, every role */}
        <section className="relative border-t border-[#EAD3CD]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 py-20 lg:py-28">
            <Heading eyebrow="One Atelier, Every Role" className="mb-14">Built for everyone<br />behind the <em className="text-gradient-rose">stay</em></Heading>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 stagger">
              {rolesInfo.map(([title, icon, text]) => (
                <div key={title} className="group glass hairline rounded-2xl p-6 hover-lift card-glow">
                  <div className="btn-rose w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110">
                    <Icon name={icon} size="sm" />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#CFCBCA]/70">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="relative border-t border-[#EAD3CD]/10 bg-[#1A1515]/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 py-20 lg:py-28">
            <Heading eyebrow="The Guest Experience" className="mb-14">Voices of the<br />Nocturnal Atelier</Heading>

            {reviews.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {reviews.map((review, index) =>
                  index === 0 ? (
                    <div key={index} className="lg:row-span-2 glass hairline rounded-3xl overflow-hidden hover-lift card-glow">
                      <div className="relative h-80 bg-[#2E2530]" style={{ background: 'radial-gradient(circle at 70% 10%, rgba(181,130,144,0.4), transparent 55%), linear-gradient(150deg,#6a4b58,#2b2227)' }}>
                        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #383537, rgba(56,53,55,0.2) 50%, transparent)' }}></div>
                        <div className="absolute bottom-6 left-6 right-6">
                          <div className="rounded-2xl p-6 bg-[#4E3B46]/85 backdrop-blur-md border border-[#EAD3CD]/10">
                            <span className="font-serif text-5xl leading-none text-gradient-rose">“</span>
                            <p className="font-serif text-xl italic leading-relaxed -mt-3 text-[#EAD3CD]">
                              {review.comment ? limit(review.comment, 120) : 'The finest experience I have ever had. Pure poetry.'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-1 text-sm mb-2 text-[#d9a9b5]">
                          <Stars rating={review.rating} />
                        </div>
                        <p className="font-semibold text-[#EAD3CD]">{review.user_name}</p>
                        <p className="text-xs uppercase mt-1 text-[#CFCBCA]/50" style={{ letterSpacing: '0.18em' }}>
                          {review.hotel_name}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div key={index} className="glass hairline rounded-3xl p-7 flex flex-col justify-between hover-lift card-glow">
                      <div>
                        <span className="font-serif text-5xl leading-none text-gradient-rose">“</span>
                        <p className="font-serif text-xl italic leading-relaxed -mt-3 text-[#EAD3CD]/90">
                          {review.comment ? limit(review.comment, 150) : 'Every detail feels intentional and deeply personal.'}
                        </p>
                      </div>
                      <div className="mt-6">
                        <div className="flex items-center gap-1 text-sm mb-2 text-[#d9a9b5]">
                          <Stars rating={review.rating} />
                        </div>
                        <p className="font-semibold text-[#EAD3CD]">{review.user_name}</p>
                        <p className="text-xs uppercase mt-1 text-[#CFCBCA]/50" style={{ letterSpacing: '0.18em' }}>
                          {review.hotel_name}
                        </p>
                      </div>
                    </div>
                  )
                )}
                {Array.from({ length: Math.max(0, 3 - reviews.length) }).map((_, i) => (
                  <div key={`fill-${i}`} className="rounded-3xl p-7 flex flex-col justify-between border border-dashed border-[#EAD3CD]/15">
                    <p className="font-serif text-xl italic leading-relaxed text-[#CFCBCA]/40">
                      "Be the first to share your experience at one of our curated destinations."
                    </p>
                    <div className="mt-6">
                      <div className="flex items-center gap-1 text-sm mb-2 text-[#A0717F]/40">
                        <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
                      </div>
                      <p className="font-semibold text-[#EAD3CD]/40">Your Name Here</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:row-span-2 glass hairline rounded-3xl overflow-hidden hover-lift card-glow">
                  <div className="relative h-80" style={{ background: 'radial-gradient(circle at 70% 10%, rgba(181,130,144,0.4), transparent 55%), linear-gradient(150deg,#6a4b58,#2b2227)' }}>
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #383537, rgba(56,53,55,0.2) 50%, transparent)' }}></div>
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="rounded-2xl p-6 bg-[#4E3B46]/85 backdrop-blur-md border border-[#EAD3CD]/10">
                        <span className="font-serif text-5xl leading-none text-gradient-rose">“</span>
                        <p className="font-serif text-xl italic leading-relaxed -mt-3 text-[#EAD3CD]">
                          The finest sleep I have ever had outside of my own estate. Pure poetry.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-1 text-sm mb-2 text-[#d9a9b5]">
                      <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
                    </div>
                    <p className="font-semibold text-[#EAD3CD]">Julian V.</p>
                    <p className="text-xs uppercase mt-1 text-[#CFCBCA]/50" style={{ letterSpacing: '0.18em' }}>London</p>
                  </div>
                </div>

                {[
                  ['"Every detail, from the thread count to the weight of the silver, feels intentional and deeply personal."', 'Elena R.', 'Milan'],
                  ['"Redefined my standards for luxury. It is simply incomparable."', 'Arthur D.', 'New York'],
                ].map(([quote, name, city]) => (
                  <div key={name} className="glass hairline rounded-3xl p-7 flex flex-col justify-between hover-lift card-glow">
                    <p className="font-serif text-xl italic leading-relaxed text-[#EAD3CD]/90">{quote}</p>
                    <div className="mt-6">
                      <div className="flex items-center gap-1 text-sm mb-2 text-[#d9a9b5]">
                        <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
                      </div>
                      <p className="font-semibold text-[#EAD3CD]">{name}</p>
                      <p className="text-xs uppercase mt-1 text-[#CFCBCA]/50" style={{ letterSpacing: '0.18em' }}>{city}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Philosophy */}
        <section className="relative overflow-hidden border-t border-[#EAD3CD]/10">
          <div className="animate-aurora absolute left-1/2 top-0 -translate-x-1/2 w-[50rem] h-[24rem] max-w-full rounded-full blur-3xl opacity-40 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(181,130,144,0.5), transparent 65%)' }} />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-16 py-24 lg:py-32">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="display-lg italic">
                Crafted for those<br />who seek <span className="text-gradient-rose pr-2">The Unspoken.</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-16">
              {[
                ['Tactile Sensation', 'We prioritize materials that beg to be touched — Egyptian cotton, brushed brass, and cold Italian marble beneath bare feet.'],
                ['Aural Comfort', 'Every NIVADA property is acoustically engineered to ensure absolute silence, protecting your most precious commodity — rest.'],
              ].map(([t, p]) => (
                <div key={t} className="glass hairline rounded-3xl p-8 hover-lift card-glow space-y-3">
                  <h3 className="font-serif text-2xl font-semibold uppercase text-[#EAD3CD]" style={{ letterSpacing: '0.12em' }}>{t}</h3>
                  <p className="text-sm leading-relaxed text-[#CFCBCA]/75">{p}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative overflow-hidden">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-16 pb-24 lg:pb-32">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#EAD3CD]/15 text-center px-6 py-16 sm:py-20" style={{ background: 'linear-gradient(135deg, #7a5360 0%, #4E3B46 50%, #2b2227 100%)' }}>
              <div className="animate-aurora absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-70" style={{ background: 'radial-gradient(circle, rgba(234,211,205,0.45), transparent 65%)' }} />
              <div className="animate-float absolute -bottom-10 -left-10 w-64 h-64 rounded-full blur-3xl bg-[#A0717F]/40" />
              <div className="relative">
                <p className="eyebrow mb-5 !text-[#EAD3CD]">Your Evening Awaits</p>
                <h2 className="display-lg mb-8">Reserve the quiet<br />you have been <em>missing.</em></h2>
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
                  <Link to="/guest/hotels" className="press btn-shine inline-flex items-center gap-3 rounded-full bg-[#EAD3CD] text-[#2a2227] font-semibold uppercase text-sm px-10 py-4 hover:bg-white transition-colors" style={{ letterSpacing: '0.14em' }}>
                    Reserve Your Escape <Icon name="arrow-right" size="sm" />
                  </Link>
                  <Link to="/login" className="link-underline text-xs font-semibold uppercase text-[#EAD3CD]" style={{ letterSpacing: '0.18em' }}>Sign in</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
