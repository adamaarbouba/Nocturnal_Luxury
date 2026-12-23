import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Alert from '../../components/Alert'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import { money, fmtDate, PageHeader, PageSkeleton, StepCard, Fact, Label, FieldLabel, SuccessPanel } from './util'

export default function CheckOutShow() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(null)
  const navigate = useNavigate()
  const timer = useRef(0)

  useEffect(() => {
    api.get(`/receptionist/check-out/${id}`).then((res) => {
      setData(res.data)
      setNotes(res.data.booking.notes ?? '')
    })
  }, [id])

  useEffect(() => () => clearTimeout(timer.current), [])

  if (!data) return <Layout><PageSkeleton rows={4} /></Layout>
  const { booking, hotel, remainingBalance } = data

  const submit = async (e) => {
    e.preventDefault()
    if (remainingBalance > 0) return
    setError(null)
    setSubmitting(true)
    try {
      const res = await api.post(`/receptionist/check-out/${id}`, { notes })
      setSuccess(res.data.message)
      timer.current = setTimeout(() => navigate('/receptionist/check-out', { state: { success: res.data.message } }), 1600)
    } catch (err) {
      setSubmitting(false)
      setError(err.response?.data?.message ?? 'Error during check-out.')
    }
  }

  if (success !== null) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto"><SuccessPanel title="Departure Complete" message={success} /></div>
      </Layout>
    )
  }

  const settled = remainingBalance <= 0

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <PageHeader center eyebrow={hotel.name} title="Departure Procedure" />

        {error && <div className="mb-6"><Alert variant="error">{error}</Alert></div>}

        <div className="glass-strong hairline rounded-3xl p-6 sm:p-10 space-y-10">
          <StepCard n={1} i={0} title="Guest Profile">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 rounded-2xl bg-[#1A1515]/30 border border-[#EAD3CD]/10">
              <Fact label="Name"><p className="font-serif text-2xl">{booking.user.name}</p></Fact>
              <Fact label="Email"><p className="text-[#CFCBCA] break-all">{booking.user.email}</p></Fact>
              <Fact label="Phone" className="md:col-span-2"><p className="text-[#CFCBCA]">{booking.user.phone ?? 'Not provided'}</p></Fact>
            </div>
          </StepCard>

          <StepCard n={2} i={1} title="Folio Details" done={settled}>
            <div className="grid grid-cols-2 gap-5 p-5 rounded-2xl bg-[#1A1515]/30 border border-[#EAD3CD]/10">
              <Fact label="Arrival"><p className="font-serif text-xl">{fmtDate(booking.check_in_date)}</p></Fact>
              <Fact label="Departure"><p className="font-serif text-xl">{fmtDate(booking.check_out_date)}</p></Fact>
              <div className="col-span-2 pt-4 border-t border-[#EAD3CD]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Fact label="Total Billing"><p className="font-serif text-3xl">${money(booking.total_amount)}</p></Fact>
                <div className="sm:text-right">
                  <Label>Outstanding Balance</Label>
                  <p className={`font-serif text-3xl ${settled ? 'text-gradient-rose' : 'text-rose-300'}`}>${money(remainingBalance)}</p>
                </div>
              </div>
            </div>

            {settled ? (
              <div className="mt-4 rounded-2xl p-5 bg-emerald-400/10 border border-emerald-300/25 flex items-start gap-3 animate-scale-in">
                <Icon name="check-circle" className="text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-serif text-xl text-emerald-300">Payment Settled</p>
                  <p className="text-emerald-200/80 text-sm">Guest account is cleared. Safe to finalize checkout.</p>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl p-5 bg-rose-500/10 border border-rose-300/30 shake">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Icon name="alert" className="text-rose-300 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-serif text-xl text-rose-300">Payment Required</p>
                      <p className="text-rose-200/80 text-sm">Clear the outstanding balance of ${money(remainingBalance)} prior to departure.</p>
                    </div>
                  </div>
                  <Link to={`/receptionist/bookings/${booking.id}/payment`} className="btn-rose btn-shine press inline-flex items-center justify-center px-5 py-2.5 rounded-full text-xs font-bold uppercase shrink-0" style={{ letterSpacing: '0.1em' }}>
                    Record Payment
                  </Link>
                </div>
              </div>
            )}
          </StepCard>

          <StepCard n={3} i={2} title="Suites to Release">
            <div className="space-y-3">
              {booking.booking_items.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-5 rounded-2xl bg-[#1A1515]/30 border border-[#EAD3CD]/10 hover:border-[#b58290]/40 transition-colors">
                  <div>
                    <p className="font-serif text-2xl text-[#EAD3CD]">Suite {item.room.room_number}</p>
                    <p className="text-sm mt-1 text-[#CFCBCA]">{item.room.room_type} &middot; Up to {item.room.capacity} Guests</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-[#e3b9c4]">${money(item.price_per_night, 0)}<span className="text-xs font-normal text-[#CFCBCA]/55">/nt</span></p>
                    <span className={`inline-block mt-2 px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border ${item.room.status === 'Occupied' ? 'bg-rose-500/10 border-rose-300/30 text-rose-300' : 'bg-[#CFCBCA]/10 border-[#CFCBCA]/20 text-[#CFCBCA]'}`}>
                      State: {item.room.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </StepCard>

          <form onSubmit={submit}>
            <StepCard n={4} i={3} title="Departure Formalities" done={false}>
              {booking.notes && (
                <div className="mb-5 rounded-2xl p-5 bg-[#A0717F]/10 border border-[#A0717F]/30">
                  <Label>Existing Notes</Label>
                  <p className="text-sm leading-relaxed text-[#EAD3CD]">{booking.notes}</p>
                </div>
              )}
              <FieldLabel>Add Checkout Notes (Optional)</FieldLabel>
              <textarea maxLength={500} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="Room condition, items to retrieve, feedback gathered..."
                className="field resize-none" />
              <p className="text-right text-[11px] text-[#CFCBCA]/45 mt-1.5">{notes.length}/500</p>
            </StepCard>

            <div className="flex flex-col sm:flex-row gap-4 pt-8 mt-8 border-t border-[#EAD3CD]/10">
              {remainingBalance > 0 ? (
                <button type="submit" disabled className="flex-1 py-4 rounded-full text-sm font-bold uppercase text-center cursor-not-allowed opacity-50 bg-[#1A1515]/40 text-[#CFCBCA] border border-[#EAD3CD]/10" style={{ letterSpacing: '0.12em' }}>
                  Confirm Departure (Payment Required)
                </button>
              ) : (
                <button type="submit" disabled={submitting} className="btn-rose btn-shine press flex-1 flex items-center justify-center gap-2 py-4 rounded-full text-sm font-bold uppercase disabled:opacity-60" style={{ letterSpacing: '0.12em' }}>
                  {submitting && <span className="spinner" aria-hidden="true" />}
                  Confirm Departure
                </button>
              )}
              <Link to="/receptionist/check-out" className="press flex-1 text-center py-4 rounded-full text-sm font-semibold uppercase text-[#CFCBCA] border border-[#EAD3CD]/15 hover:bg-[#EAD3CD]/5 hover:border-[#b58290]/50 transition-colors" style={{ letterSpacing: '0.12em' }}>
                Dismiss
              </Link>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}
