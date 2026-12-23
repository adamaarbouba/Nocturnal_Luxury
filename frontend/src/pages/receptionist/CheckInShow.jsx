import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Alert from '../../components/Alert'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import { money, fmtDate, PayBadge, PageHeader, PageSkeleton, StepCard, Fact, FieldLabel, SuccessPanel } from './util'

export default function CheckInShow() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(null)
  const navigate = useNavigate()
  const timer = useRef(0)

  useEffect(() => {
    api.get(`/receptionist/check-in/${id}`).then((res) => {
      setData(res.data)
      setNotes(res.data.booking.notes ?? '')
    })
  }, [id])

  useEffect(() => () => clearTimeout(timer.current), [])

  if (!data) return <Layout><PageSkeleton rows={4} /></Layout>
  const { booking, hotel } = data

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await api.post(`/receptionist/check-in/${id}`, { notes })
      setSuccess(res.data.message)
      timer.current = setTimeout(() => navigate('/receptionist/check-in', { state: { success: res.data.message } }), 1600)
    } catch (err) {
      setSubmitting(false)
      setError(err.response?.data?.message ?? 'Error during check-in.')
    }
  }

  if (success !== null) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto"><SuccessPanel title="Guest Checked In" message={success} /></div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <PageHeader center eyebrow={hotel.name} title="Arrival Procedure" />

        {error && <div className="mb-6"><Alert variant="error">{error}</Alert></div>}

        <div className="glass-strong hairline rounded-3xl p-6 sm:p-10 space-y-10">
          <StepCard n={1} i={0} title="Guest Profile">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 rounded-2xl bg-[#1A1515]/30 border border-[#EAD3CD]/10">
              <Fact label="Name"><p className="font-serif text-2xl">{booking.user.name}</p></Fact>
              <Fact label="Email"><p className="text-[#CFCBCA] break-all">{booking.user.email}</p></Fact>
              <Fact label="Phone" className="md:col-span-2"><p className="text-[#CFCBCA]">{booking.user.phone ?? 'Not provided'}</p></Fact>
            </div>
          </StepCard>

          <StepCard n={2} i={1} title="Folio Details">
            <div className="grid grid-cols-2 gap-5 p-5 rounded-2xl bg-[#1A1515]/30 border border-[#EAD3CD]/10">
              <Fact label="Arrival"><p className="font-serif text-xl">{fmtDate(booking.check_in_date)}</p></Fact>
              <Fact label="Departure"><p className="font-serif text-xl">{fmtDate(booking.check_out_date)}</p></Fact>
              <div className="col-span-2 pt-4 border-t border-[#EAD3CD]/10 flex flex-wrap justify-between items-center gap-3">
                <Fact label="Outstanding Balance"><p className="font-serif text-4xl text-gradient-rose leading-none">${money(booking.total_amount)}</p></Fact>
                <PayBadge status={booking.payment_status} />
              </div>
            </div>
          </StepCard>

          <StepCard n={3} i={2} title="Pre-Cleared Suites">
            <div className="space-y-3">
              {booking.booking_items.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-5 rounded-2xl bg-[#1A1515]/30 border border-[#EAD3CD]/10 hover:border-[#b58290]/40 transition-colors">
                  <div>
                    <p className="font-serif text-2xl text-[#EAD3CD]">Suite {item.room.room_number}</p>
                    <p className="text-sm mt-1 text-[#CFCBCA]">{item.room.room_type} &middot; Up to {item.room.capacity} Guests</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-[#e3b9c4]">${money(item.price_per_night, 0)}<span className="text-xs font-normal text-[#CFCBCA]/55">/nt</span></p>
                    <span className={`inline-block mt-2 px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border ${item.room.status === 'Reserved' ? 'bg-sky-400/10 border-sky-300/30 text-sky-300' : 'bg-[#CFCBCA]/10 border-[#CFCBCA]/20 text-[#CFCBCA]'}`}>
                      Status: {item.room.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </StepCard>

          <form onSubmit={submit}>
            <StepCard n={4} i={3} title="Arrival Formalities" done={false}>
              <FieldLabel>Administrative Notes (Optional)</FieldLabel>
              <textarea maxLength={500} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="Luggage assistance required, late arrival verified, etc."
                className="field resize-none" />
              <p className="text-right text-[11px] text-[#CFCBCA]/45 mt-1.5">{notes.length}/500</p>
            </StepCard>

            <div className="flex flex-col sm:flex-row gap-4 pt-8 mt-8 border-t border-[#EAD3CD]/10">
              <button type="submit" disabled={submitting} className="btn-rose btn-shine press flex-1 flex items-center justify-center gap-2 py-4 rounded-full text-sm font-bold uppercase disabled:opacity-60" style={{ letterSpacing: '0.12em' }}>
                {submitting ? <span className="spinner" aria-hidden="true" /> : <Icon name="check" size="sm" />}
                Confirm Check-In
              </button>
              <Link to="/receptionist/check-in" className="press flex-1 text-center py-4 rounded-full text-sm font-semibold uppercase text-[#CFCBCA] border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/5 hover:border-[#b58290]/50 transition-colors" style={{ letterSpacing: '0.12em' }}>
                Dismiss
              </Link>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}
