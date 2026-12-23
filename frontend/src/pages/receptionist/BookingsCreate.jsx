import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import Alert from '../../components/Alert'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import { money, fmtDate, PageHeader, PageSkeleton, FieldLabel, FieldError, Steps, Label } from './util'

function Step({ n, title, done, children, i }) {
  return (
    <section className="glass hairline rounded-3xl p-6 sm:p-8 animate-fade-up" style={{ '--i': i }}>
      <h3 className="font-serif text-2xl sm:text-3xl text-[#EAD3CD] mb-7 flex items-center gap-4">
        <span className={`w-10 h-10 shrink-0 rounded-full inline-flex items-center justify-center text-sm font-bold font-sans transition-all duration-500 ${done ? 'btn-rose' : 'border border-[#b58290]/50 text-[#d9a9b5]'}`}>
          {done ? <Icon name="checkmark" size="sm" /> : n}
        </span>
        {title}
      </h3>
      {children}
    </section>
  )
}

export default function BookingsCreate() {
  const [hotel, setHotel] = useState(null)
  const [availableRooms, setAvailableRooms] = useState([])
  const [form, setForm] = useState({
    guest_name: '', guest_email: '', guest_phone: '', guest_address: '',
    check_in_date: '', check_out_date: '', room_ids: [], special_requests: '', notes: '',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/receptionist/bookings/create').then((res) => {
      setHotel(res.data.hotel)
      setAvailableRooms(res.data.availableRooms)
    })
  }, [])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const toggleRoom = (id) =>
    setForm((f) => ({
      ...f,
      room_ids: f.room_ids.includes(id) ? f.room_ids.filter((r) => r !== id) : [...f.room_ids, id],
    }))

  const today = new Date().toISOString().slice(0, 10)
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10)

  const submit = async (e) => {
    e.preventDefault()
    setErrors({})
    setError(null)
    setSubmitting(true)
    try {
      const res = await api.post('/receptionist/bookings', form)
      navigate(`/receptionist/bookings/${res.data.booking.id}`, { state: { success: res.data.message } })
    } catch (err) {
      setSubmitting(false)
      if (err.response?.status === 422) setErrors(err.response.data.errors ?? {})
      else setError(err.response?.data?.message ?? 'Error creating booking.')
    }
  }

  if (!hotel) return <Layout><PageSkeleton stats={2} rows={2} /></Layout>

  // Live summary (display only)
  const selected = availableRooms.filter((r) => form.room_ids.includes(r.id))
  const nights = form.check_in_date && form.check_out_date
    ? Math.max(0, Math.round((new Date(form.check_out_date) - new Date(form.check_in_date)) / 86400000))
    : 0
  const perNight = selected.reduce((s, r) => s + Number(r.price_per_night ?? 0), 0)
  const estimate = perNight * nights
  const guestDone = !!(form.guest_name && form.guest_email && form.guest_phone && form.guest_address)
  const datesDone = nights > 0
  const roomsDone = selected.length > 0

  return (
    <Layout>
      <Breadcrumbs links={[
        { label: 'Dashboard', url: '/receptionist/dashboard' },
        { label: 'Bookings', url: '/receptionist/bookings' },
        { label: 'Create New', url: '#' },
      ]} />

      <PageHeader eyebrow={hotel.name} title="Create Booking" subtitle="Secure accommodations for discerning guests." />

      <Steps steps={[
        { label: 'Guest', done: guestDone },
        { label: 'Stay', done: datesDone },
        { label: 'Suites', done: roomsDone },
        { label: 'Confirm', done: guestDone && datesDone && roomsDone },
      ]} />

      {error && <div className="mb-6"><Alert variant="error">{error}</Alert></div>}

      <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8 min-w-0">
          <Step n={1} i={0} title="Guest Details" done={guestDone}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <FieldLabel>Full Name</FieldLabel>
                <input type="text" required value={form.guest_name} onChange={set('guest_name')} className="field" placeholder="e.g. Julian Vanderbilt" aria-invalid={errors.guest_name ? 'true' : undefined} />
                <FieldError>{errors.guest_name?.[0]}</FieldError>
              </div>
              <div>
                <FieldLabel>Email Address</FieldLabel>
                <input type="email" required value={form.guest_email} onChange={set('guest_email')} className="field" placeholder="julian@example.com" aria-invalid={errors.guest_email ? 'true' : undefined} />
                <FieldError>{errors.guest_email?.[0]}</FieldError>
              </div>
              <div>
                <FieldLabel>Private Line</FieldLabel>
                <input type="text" required value={form.guest_phone} onChange={set('guest_phone')} className="field" placeholder="+1 555-0199" aria-invalid={errors.guest_phone ? 'true' : undefined} />
                <FieldError>{errors.guest_phone?.[0]}</FieldError>
              </div>
              <div>
                <FieldLabel>Origin Estate (Address)</FieldLabel>
                <input type="text" required value={form.guest_address} onChange={set('guest_address')} className="field" placeholder="123 Serenity Blvd, NY" aria-invalid={errors.guest_address ? 'true' : undefined} />
                <FieldError>{errors.guest_address?.[0]}</FieldError>
              </div>
            </div>
          </Step>

          <Step n={2} i={1} title="Duration of Stay" done={datesDone}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <FieldLabel>Arrival</FieldLabel>
                <input type="date" required min={today} value={form.check_in_date} onChange={set('check_in_date')} className="field" style={{ colorScheme: 'dark' }} aria-invalid={errors.check_in_date ? 'true' : undefined} />
                <FieldError>{errors.check_in_date?.[0]}</FieldError>
              </div>
              <div>
                <FieldLabel>Departure</FieldLabel>
                <input type="date" required min={tomorrow} value={form.check_out_date} onChange={set('check_out_date')} className="field" style={{ colorScheme: 'dark' }} aria-invalid={errors.check_out_date ? 'true' : undefined} />
                <FieldError>{errors.check_out_date?.[0]}</FieldError>
              </div>
            </div>
          </Step>

          <Step n={3} i={2} title="Suite Selection" done={roomsDone}>
            {availableRooms.length === 0 ? (
              <div className="rounded-2xl p-6 text-center bg-rose-500/10 border border-rose-300/25">
                <p className="text-rose-300 italic font-medium">No suites available for the selected parameters.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
                  {availableRooms.map((room) => {
                    const checked = form.room_ids.includes(room.id)
                    return (
                      <label key={room.id} className={`group block relative rounded-2xl p-5 cursor-pointer overflow-hidden transition-all duration-500 hover:-translate-y-1 ${checked ? 'bg-[#A0717F]/20 border border-[#d9a9b5] shadow-[0_18px_40px_-20px_rgba(160,113,127,0.8)]' : 'bg-[#1A1515]/30 border border-[#EAD3CD]/12 hover:border-[#b58290]/50'}`}>
                        <input type="checkbox" checked={checked} onChange={() => toggleRoom(room.id)} className="sr-only" />
                        <span className={`absolute top-4 right-4 w-6 h-6 rounded-full inline-flex items-center justify-center transition-all duration-300 ${checked ? 'btn-rose scale-100' : 'border border-[#EAD3CD]/25 scale-90'}`}>
                          {checked && <Icon name="checkmark" size="xs" />}
                        </span>
                        <p className="font-serif text-2xl text-[#EAD3CD] mb-1">Suite {room.room_number}</p>
                        <p className="text-[11px] font-semibold uppercase text-[#CFCBCA]/60 mb-4" style={{ letterSpacing: '0.18em' }}>{room.room_type}</p>
                        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#EAD3CD]/10 text-sm">
                          <span className="text-[#CFCBCA]">{room.capacity} Guests cap.</span>
                          <span className="font-bold text-[#e3b9c4]">${money(room.price_per_night, 0)} / night</span>
                        </div>
                      </label>
                    )
                  })}
                </div>
                <FieldError>{errors.room_ids?.[0]}</FieldError>
              </>
            )}
          </Step>

          <Step n={4} i={3} title="Final Preparations" done={false}>
            <div className="space-y-5">
              <div>
                <FieldLabel>Special Requests <span className="italic normal-case tracking-normal text-[#CFCBCA]/50">(Optional)</span></FieldLabel>
                <textarea rows={3} value={form.special_requests} onChange={set('special_requests')} className="field resize-none" placeholder="Dietary restrictions, pillow preferences, specific views..." />
                <FieldError>{errors.special_requests?.[0]}</FieldError>
              </div>
              <div>
                <FieldLabel>Internal Notes <span className="italic normal-case tracking-normal text-[#CFCBCA]/50">(Optional)</span></FieldLabel>
                <textarea rows={2} value={form.notes} onChange={set('notes')} className="field resize-none" placeholder="Administrative details..." />
                <FieldError>{errors.notes?.[0]}</FieldError>
              </div>
            </div>
          </Step>
        </div>

        {/* Live summary */}
        <aside className="lg:sticky lg:top-24 animate-fade-up min-w-0" style={{ '--i': 2 }}>
          <div className="glass-strong hairline relative overflow-hidden rounded-3xl p-6 sm:p-7">
            <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#A0717F]/30 blur-3xl animate-aurora" />
            <p className="eyebrow relative mb-1">Live Summary</p>
            <h3 className="relative font-serif text-3xl text-[#EAD3CD] mb-6">Reservation</h3>

            <dl className="relative space-y-5 text-sm">
              <div>
                <Label>Guest</Label>
                <p className="text-[#EAD3CD] font-semibold break-words">{form.guest_name || <span className="text-[#CFCBCA]/40 font-normal italic">Awaiting details</span>}</p>
                {form.guest_email && <p className="text-xs text-[#CFCBCA]/70 break-all">{form.guest_email}</p>}
              </div>
              <div>
                <Label>Stay</Label>
                <p className="text-[#EAD3CD] font-semibold">
                  {form.check_in_date && form.check_out_date
                    ? <>{fmtDate(form.check_in_date)} <span className="text-[#b58290]">→</span> {fmtDate(form.check_out_date)}</>
                    : <span className="text-[#CFCBCA]/40 font-normal italic">Select dates</span>}
                </p>
                {nights > 0 && <p className="text-xs text-[#CFCBCA]/70">{nights} {nights === 1 ? 'night' : 'nights'}</p>}
              </div>
              <div>
                <Label>Suites</Label>
                {selected.length ? (
                  <ul className="space-y-1.5">
                    {selected.map((r) => (
                      <li key={r.id} className="flex justify-between gap-3 animate-scale-in">
                        <span className="text-[#EAD3CD]">Suite {r.room_number}</span>
                        <span className="text-[#CFCBCA]/75">${money(r.price_per_night, 0)}</span>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-[#CFCBCA]/40 italic">None chosen yet</p>}
              </div>
            </dl>

            <div className="relative mt-6 pt-5 border-t border-[#EAD3CD]/12">
              <Label>Estimated Total</Label>
              <p className="font-serif text-5xl text-gradient-rose leading-none">${money(estimate)}</p>
              <p className="mt-2 text-[11px] text-[#CFCBCA]/55">Final amount is confirmed by the system on submit.</p>
            </div>

            <div className="relative mt-7 flex flex-col gap-3">
              <button type="submit" disabled={submitting} className="btn-rose btn-shine press flex items-center justify-center gap-2 w-full py-4 rounded-full text-sm font-bold uppercase disabled:opacity-60" style={{ letterSpacing: '0.12em' }}>
                {submitting && <span className="spinner" aria-hidden="true" />}
                Confirm Reservation
              </button>
              <Link to="/receptionist/bookings" className="press text-center py-3.5 rounded-full text-sm font-semibold uppercase text-[#CFCBCA] border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/5 hover:border-[#b58290]/50 transition-colors" style={{ letterSpacing: '0.12em' }}>
                Cancel
              </Link>
            </div>
          </div>
        </aside>
      </form>
    </Layout>
  )
}
