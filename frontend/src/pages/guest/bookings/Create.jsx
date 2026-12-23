import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../../lib/api'
import Layout from '../../../components/Layout'
import Icon from '../../../components/Icon'
import { money, nightsBetween } from './../fmt'
import { Ambient, PageHeader, PageSkeleton, NotFound } from '../ui'

export default function GuestBookingsCreate() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [room, setRoom] = useState(null)
  const [form, setForm] = useState({ check_in_date: '', check_out_date: '', special_requests: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get(`/guest/rooms/${id}/book`).then(res => setRoom(res.data.room)).catch(() => setRoom(false))
  }, [id])

  if (room === null) return <Layout><PageSkeleton variant="split" /></Layout>
  if (room === false) return <Layout><NotFound>Room not found.</NotFound></Layout>

  const nights = form.check_in_date && form.check_out_date ? Math.max(nightsBetween(form.check_in_date, form.check_out_date), 0) : 0
  const total = nights * Number(room.price_per_night)

  const submit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})
    try {
      const res = await api.post(`/guest/rooms/${id}/book`, form)
      navigate(`/guest/bookings/${res.data.booking.id}/confirmation`)
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
    } finally {
      setSubmitting(false)
    }
  }

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  const dayAfter = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)

  const fmtShort = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const step = !form.check_in_date ? 1 : !form.check_out_date ? 2 : 3
  const steps = ['Select dates', 'Check-out', 'Confirm']
  const lbl = 'block eyebrow !text-[0.62rem] !tracking-[0.25em] mb-2.5'

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative">
          <PageHeader eyebrow="Reservation" title={<>Reserve <span className="text-gradient-rose">Your Stay</span></>}
            crumbs={[{ label: 'Hotels', url: '/guest/hotels' }, { label: room.hotel?.name ?? 'Hotel', url: `/guest/hotels/${room.hotel_id}` }, { label: 'Book', url: '#' }]} />

          {/* Steps */}
          <ol className="animate-fade-up flex items-center gap-2 sm:gap-4 mb-10 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em]" style={{ '--i': 2 }}>
            {steps.map((s, i) => (
              <li key={s} className={`flex items-center gap-2 sm:gap-3 ${i < steps.length - 1 ? 'flex-1' : ''}`}>
                <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center border transition-all duration-500 ${i + 1 < step ? 'btn-rose border-transparent' : i + 1 === step ? 'border-[#b58290] text-[#EAD3CD] bg-[#A0717F]/25 animate-glow-pulse' : 'border-[#EAD3CD]/20 text-[#CFCBCA]/50'}`}>
                  {i + 1 < step ? <Icon name="checkmark" size="xs" /> : i + 1}
                </span>
                <span className={`hidden sm:inline ${i + 1 <= step ? 'text-[#EAD3CD]' : 'text-[#CFCBCA]/45'}`}>{s}</span>
                {i < steps.length - 1 && <span className="flex-1 h-px" style={{ background: i + 1 < step ? 'linear-gradient(90deg,#b58290,#b58290)' : 'rgba(234,211,205,0.14)' }} />}
              </li>
            ))}
          </ol>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Booking Form */}
            <div className="lg:col-span-2">
              <div className="animate-fade-up glass hairline rounded-[1.75rem] p-6 sm:p-9" style={{ '--i': 3 }}>
                <h2 className="display-md mb-7">Booking Details</h2>

                <form onSubmit={submit} className="space-y-6">
                  <div className="relative overflow-hidden flex items-center gap-4 rounded-2xl p-5 border border-[#b58290]/30" style={{ background: 'linear-gradient(145deg, rgba(160,113,127,0.22), rgba(26,21,21,0.35))' }}>
                    <span className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center btn-rose"><Icon name="building" size="sm" /></span>
                    <div className="min-w-0">
                      <p className="eyebrow !text-[0.58rem]">Hotel</p>
                      <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD] leading-tight">{room.hotel?.name}</h3>
                      <p className="text-sm text-[#CFCBCA]/80 mt-0.5">Room {room.room_number} - {room.room_type}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="check_in_date" className={lbl}>
                        Check-in Date <span className="text-[#b58290]">*</span>
                      </label>
                      <input type="date" id="check_in_date" min={tomorrow} value={form.check_in_date}
                        onChange={e => setForm({ ...form, check_in_date: e.target.value })}
                        className="field" {...(errors.check_in_date ? { 'aria-invalid': 'true' } : {})} />
                      {errors.check_in_date && <p className="animate-fade-up text-rose-300 text-sm mt-1.5">{errors.check_in_date[0]}</p>}
                    </div>

                    <div>
                      <label htmlFor="check_out_date" className={lbl}>
                        Check-out Date <span className="text-[#b58290]">*</span>
                      </label>
                      <input type="date" id="check_out_date" min={dayAfter} value={form.check_out_date}
                        onChange={e => setForm({ ...form, check_out_date: e.target.value })}
                        className="field" {...(errors.check_out_date ? { 'aria-invalid': 'true' } : {})} />
                      {errors.check_out_date && <p className="animate-fade-up text-rose-300 text-sm mt-1.5">{errors.check_out_date[0]}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="special_requests" className={lbl}>
                      Special Requests
                    </label>
                    <textarea id="special_requests" rows={4} maxLength={500}
                      placeholder="Any special requests or preferences? (e.g., high floor, near elevator, etc.)"
                      value={form.special_requests}
                      onChange={e => setForm({ ...form, special_requests: e.target.value })}
                      className="field" />
                    <p className="text-xs text-[#CFCBCA]/60 mt-1.5">Optional - max 500 characters</p>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row gap-4 pt-2">
                    <Link to={`/guest/hotels/${room.hotel_id}`}
                      className="press btn-shine sm:flex-1 text-center rounded-full px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#EAD3CD] bg-[#EAD3CD]/5 border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/10 hover:border-[#b58290]/50">
                      Cancel
                    </Link>
                    <button type="submit" disabled={submitting}
                      className="btn-rose btn-shine press sm:flex-[2] rounded-full px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] disabled:opacity-60 flex items-center justify-center gap-2">
                      {submitting && <span className="spinner" aria-hidden="true" />}
                      {submitting ? 'Booking…' : 'Confirm Booking'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Booking Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="animate-slide-left glass-strong hairline rounded-[1.75rem] p-6 sm:p-8 lg:sticky lg:top-24 overflow-hidden" style={{ '--i': 3 }}>
                <div aria-hidden="true" className="absolute -top-20 -right-20 w-56 h-56 rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, rgba(160,113,127,0.35), transparent 70%)' }} />
                <div className="relative">
                  <p className="eyebrow mb-2">Summary</p>
                  <h3 className="display-md mb-6">Booking Summary</h3>

                  <dl className="space-y-3.5 pb-6 border-b border-[#EAD3CD]/10 text-sm">
                    {[['Room Type', room.room_type], ['Room No.', room.room_number], ['Capacity', `${room.capacity} Guests`]].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-3">
                        <dt className="text-[#CFCBCA]/75">{k}</dt>
                        <dd className="font-semibold text-[#EAD3CD] text-right">{v}</dd>
                      </div>
                    ))}
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#CFCBCA]/75">Price/Night</dt>
                      <dd className="font-semibold text-[#d9b0bb]">${money(room.price_per_night)}</dd>
                    </div>
                  </dl>

                  <div className="space-y-4 py-6 border-b border-[#EAD3CD]/10">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="eyebrow !text-[0.58rem] !text-[#CFCBCA]/55 mb-1">Check-in</p>
                        <p className="font-semibold text-[#EAD3CD] text-sm">{form.check_in_date ? fmtShort(form.check_in_date) : '-'}</p>
                      </div>
                      <div>
                        <p className="eyebrow !text-[0.58rem] !text-[#CFCBCA]/55 mb-1">Check-out</p>
                        <p className="font-semibold text-[#EAD3CD] text-sm">{form.check_out_date ? fmtShort(form.check_out_date) : '-'}</p>
                      </div>
                    </div>
                    <div>
                      <p className="eyebrow !text-[0.58rem] !text-[#CFCBCA]/55 mb-1">Number of Nights</p>
                      <p className="font-semibold text-[#EAD3CD]">{nights} nights</p>
                    </div>
                  </div>

                  <div className="pt-6 text-center">
                    <p className="eyebrow !text-[0.6rem] !text-[#CFCBCA]/60 mb-2">Total Cost</p>
                    <p key={total} className="animate-scale-in font-serif text-5xl font-semibold text-gradient-rose">${money(nights > 0 ? total : room.price_per_night)}</p>
                    <p className="text-xs text-[#CFCBCA]/65 mt-3">{nights} nights × ${money(room.price_per_night)}/night</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
