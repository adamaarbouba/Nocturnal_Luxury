import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Alert from '../../components/Alert'
import Breadcrumbs from '../../components/Breadcrumbs'
import api from '../../lib/api'
import { money, fmtDate, pad5, StatusBadge, PayBadge, PageHeader, PageSkeleton, Section, Label, BackLink, Steps } from './util'

const flow = ['pending', 'confirmed', 'checked_in', 'checked_out']
const flowLabels = { pending: 'Pending', confirmed: 'Confirmed', checked_in: 'Checked In', checked_out: 'Checked Out' }

export default function BookingsShow() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [flash, setFlash] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()

  const load = () => api.get(`/receptionist/bookings/${id}`).then((res) => setData(res.data))

  useEffect(() => {
    load()
    if (location.state?.success) setFlash({ variant: 'success', message: location.state.success })
  }, [id])

  if (!data) return <Layout><PageSkeleton stats={3} rows={2} /></Layout>
  const { booking, hotel } = data

  const confirmBooking = async () => {
    try {
      const res = await api.post(`/receptionist/bookings/${id}/confirm`)
      setFlash({ variant: 'success', message: res.data.message })
      load()
    } catch (err) {
      setFlash({ variant: 'error', message: err.response?.data?.message ?? 'Error confirming booking.' })
    }
  }

  const cancelBooking = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    try {
      await api.post(`/receptionist/bookings/${id}/cancel`)
      navigate('/receptionist/bookings', { state: { success: 'Booking cancelled successfully. Rooms released.' } })
    } catch (err) {
      setFlash({ variant: 'error', message: err.response?.data?.message ?? 'Error cancelling booking.' })
    }
  }

  const stage = flow.indexOf(booking.status)
  const primary = 'btn-rose btn-shine press inline-flex items-center justify-center px-8 py-3 rounded-full text-sm font-bold uppercase'
  const tracking = { letterSpacing: '0.12em' }

  return (
    <Layout>
      <Breadcrumbs links={[
        { label: 'Receptionist Dashboard', url: '/receptionist/dashboard' },
        { label: 'Bookings', url: '/receptionist/bookings' },
        { label: `Folio #${pad5(booking.id)}`, url: '#' },
      ]} />

      <PageHeader eyebrow={hotel.name} title={`Folio #${pad5(booking.id)}`}>
        <div className="flex flex-wrap gap-2"><StatusBadge status={booking.status} /><PayBadge status={booking.payment_status} /></div>
      </PageHeader>

      {flash && <div className="mb-6"><Alert variant={flash.variant}>{flash.message}</Alert></div>}

      <div className="space-y-8">
        <Section i={0}>
          {stage >= 0 && <Steps steps={flow.map((s, i) => ({ label: flowLabels[s], done: i <= stage }))} />}

          <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 gap-4">
            <div>
              <Label>Reservation Status</Label>
              <p className="font-serif text-4xl text-[#EAD3CD]">
                {booking.status.replace('_', ' ').replace(/^./, (c) => c.toUpperCase())}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-8 border-y border-[#EAD3CD]/10">
            <div>
              <Label>Arrival</Label>
              <p className="font-serif text-2xl text-[#EAD3CD]">{fmtDate(booking.check_in_date)}</p>
            </div>
            <div>
              <Label>Departure</Label>
              <p className="font-serif text-2xl text-[#EAD3CD]">{fmtDate(booking.check_out_date)}</p>
            </div>
            <div>
              <Label>Total Balance</Label>
              <p className="font-serif text-4xl text-gradient-rose leading-none">${money(booking.total_amount)}</p>
              <p className="text-xs mt-2 italic text-[#CFCBCA]">{booking.payment_status.replace(/^./, (c) => c.toUpperCase())}</p>
            </div>
          </div>

          {booking.status === 'pending' && (
            <div className="mt-8 flex flex-wrap gap-4">
              <button type="button" onClick={confirmBooking} className="press inline-flex items-center justify-center px-8 py-3 rounded-full text-sm font-bold uppercase text-white bg-sky-500 hover:bg-sky-400 shadow-[0_10px_30px_-10px_rgba(59,130,246,0.7)] transition-colors" style={tracking}>
                Confirm Booking
              </button>
              <Link to={`/receptionist/check-in/${booking.id}`} className={primary} style={tracking}>Check-In Guest</Link>
              <button type="button" onClick={cancelBooking} className="press inline-flex items-center justify-center px-8 py-3 rounded-full text-sm font-semibold uppercase text-rose-300 border border-rose-400/50 hover:bg-rose-500/15 transition-colors" style={tracking}>
                Cancel Booking
              </button>
            </div>
          )}
          {booking.status === 'confirmed' && (
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to={`/receptionist/check-in/${booking.id}`} className={primary} style={tracking}>Check-In Guest</Link>
            </div>
          )}
          {booking.status === 'checked_in' && (
            <div className="mt-8">
              <Link to={`/receptionist/check-out/${booking.id}`} className={primary} style={tracking}>Process Check-Out</Link>
            </div>
          )}
        </Section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Section i={1} icon="user" title="Guest Profile">
            <div className="space-y-5">
              <div><Label>Name</Label><p className="font-serif text-2xl text-[#EAD3CD]">{booking.user.name}</p></div>
              <div><Label>Email</Label><p className="text-[#CFCBCA] break-all">{booking.user.email}</p></div>
              <div><Label>Phone</Label><p className="text-[#CFCBCA]">{booking.user.phone ?? 'Not provided'}</p></div>
              <div><Label>Address</Label><p className="text-[#CFCBCA]">{booking.user.address ?? 'Not provided'}</p></div>
            </div>
          </Section>

          {(booking.special_requests || booking.notes) && (
            <div className="space-y-8">
              {booking.special_requests && (
                <Section i={2} icon="sparkles" title="Special Requests">
                  <p className="text-sm leading-relaxed italic text-[#CFCBCA]">"{booking.special_requests}"</p>
                </Section>
              )}
              {booking.notes && (
                <Section i={3} icon="file" title="Internal Notes">
                  <p className="text-sm leading-relaxed text-[#CFCBCA]">{booking.notes}</p>
                </Section>
              )}
            </div>
          )}
        </div>

        <Section i={4} icon="building" title="Suite Accommodations">
          <div className="space-y-4 stagger">
            {booking.booking_items.map((item) => (
              <div key={item.id} className="rounded-2xl p-5 bg-[#1A1515]/30 border border-[#EAD3CD]/10 hover:border-[#b58290]/40 transition-colors">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  <div><Label>Suite No.</Label><p className="font-serif text-2xl text-[#EAD3CD]">{item.room.room_number}</p></div>
                  <div><Label>Category</Label><p className="text-[#CFCBCA]">{item.room.room_type}</p></div>
                  <div><Label>Capacity</Label><p className="text-[#CFCBCA]">{item.room.capacity} {item.room.capacity === 1 ? 'Guest' : 'Guests'}</p></div>
                  <div>
                    <Label>Rate</Label>
                    <p className="text-lg font-bold text-[#e3b9c4]">${money(item.price_per_night)} <span className="text-xs font-normal text-[#CFCBCA]/55">/ night</span></p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <div className="mt-10"><BackLink to="/receptionist/bookings">Back to Directory</BackLink></div>
    </Layout>
  )
}
