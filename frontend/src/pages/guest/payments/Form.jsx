import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../../lib/api'
import Layout from '../../../components/Layout'
import Breadcrumbs from '../../../components/Breadcrumbs'
import Icon from '../../../components/Icon'
import Alert from '../../../components/Alert'
import { money, fmtDate } from './../fmt'
import { Ambient, PageHeader, PageSkeleton, NotFound, CtaLink } from '../ui'

export default function GuestPaymentsForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [payForm, setPayForm] = useState({ amount: '', cardholder_name: '', card_number: '', expiry_date: '', cvv: '' })
  const [payErrors, setPayErrors] = useState({})
  const [payError, setPayError] = useState('')
  const [submittingPay, setSubmittingPay] = useState(false)

  const [refundForm, setRefundForm] = useState({ amount: '', reason: '' })
  const [refundErrors, setRefundErrors] = useState({})
  const [refundError, setRefundError] = useState('')
  const [refundOk, setRefundOk] = useState('')
  const [submittingRefund, setSubmittingRefund] = useState(false)

  const load = () => api.get(`/guest/bookings/${id}/payment`).then(res => {
    setData(res.data)
    setPayForm(f => ({ ...f, amount: res.data.remainingBalance }))
    setRefundForm(f => ({ ...f, amount: res.data.amountPaid }))
  }).catch(() => setData(false))

  useEffect(() => { load() }, [id])

  if (data === null) return <Layout><PageSkeleton variant="split" /></Layout>
  if (data === false) return <Layout><NotFound>Booking not found.</NotFound></Layout>

  const { booking, remainingBalance, amountPaid } = data

  const submitPayment = async (e) => {
    e.preventDefault()
    setSubmittingPay(true)
    setPayError('')
    setPayErrors({})
    try {
      await api.post(`/guest/bookings/${id}/payment`, payForm)
      navigate('/guest/bookings')
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) {
        setPayErrors(err.response.data.errors)
      } else {
        setPayError(err.response?.data?.message ?? 'Payment failed')
      }
    } finally {
      setSubmittingPay(false)
    }
  }

  const submitRefund = async (e) => {
    e.preventDefault()
    setSubmittingRefund(true)
    setRefundError('')
    setRefundOk('')
    setRefundErrors({})
    try {
      const res = await api.post(`/guest/bookings/${id}/refund-request`, refundForm)
      setRefundOk(res.data.message)
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) {
        setRefundErrors(err.response.data.errors)
      } else {
        setRefundError(err.response?.data?.message ?? 'Could not submit refund request')
      }
    } finally {
      setSubmittingRefund(false)
    }
  }

  const lbl = 'block eyebrow !text-[0.62rem] !tracking-[0.25em] mb-2.5'
  const err = (m) => m && <p className="animate-fade-up text-xs text-rose-300 mt-1.5">{m[0]}</p>
  const inv = (m) => (m ? { 'aria-invalid': 'true' } : {})
  const digits = String(payForm.card_number ?? '').padEnd(16, '•').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()

  return (
    <Layout>
      <div className="relative">
        <Ambient />
        <div className="relative max-w-5xl mx-auto">
          <PageHeader
            crumbs={[
              { label: 'My Bookings', url: '/guest/bookings' },
              { label: 'Process Payment', url: '#' },
            ]}
            eyebrow="Secure checkout" title={<>Process <span className="text-gradient-rose">Payment</span></>}
            subtitle={booking.hotel?.name}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Payment Form */}
            <div className="lg:col-span-2 space-y-8">
              {remainingBalance > 0 ? (
                <div className="animate-fade-up glass hairline relative overflow-hidden rounded-[1.75rem]" style={{ '--i': 2 }}>
                  <div className="p-6 sm:p-9">
                    <header className="mb-8 text-center">
                      <span className="mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center border border-[#b58290]/40 bg-[#A0717F]/15 text-[#d9b0bb]"><Icon name="lock" size="sm" /></span>
                      <h2 className="display-md mb-2">Complete Payment</h2>
                      <p className="text-[#CFCBCA]/75 text-sm">Enter your secure payment details below.</p>
                    </header>

                    {/* Live card preview */}
                    <div aria-hidden="true" className="relative mx-auto mb-8 w-full max-w-sm aspect-[1.6/1] rounded-2xl p-5 sm:p-6 overflow-hidden flex flex-col justify-between border border-white/15"
                      style={{ background: 'linear-gradient(135deg, #b58290 0%, #A0717F 30%, #4E3B46 70%, #1A1515 100%)', boxShadow: '0 30px 60px -25px rgba(160,113,127,0.7)' }}>
                      <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full opacity-40" style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.5), transparent 65%)' }} />
                      <div className="relative flex justify-between items-center">
                        <span className="font-serif italic text-lg text-white/90">Nocturnal Luxury</span>
                        <span className="w-10 h-7 rounded-md" style={{ background: 'linear-gradient(135deg, #f0cdd5, #c99a86)' }} />
                      </div>
                      <p className="relative font-mono text-base sm:text-xl tracking-[0.12em] text-white drop-shadow">{digits}</p>
                      <div className="relative flex justify-between text-[10px] uppercase tracking-[0.2em] text-white/80">
                        <span className="truncate max-w-[60%]">{payForm.cardholder_name || 'Cardholder'}</span>
                        <span>{payForm.expiry_date || 'MM/YY'}</span>
                      </div>
                    </div>

                    {payError && (
                      <div className="mb-6 shake">
                        <Alert variant="error">{payError}</Alert>
                      </div>
                    )}

                    <form onSubmit={submitPayment} className="space-y-6">
                      <div className="rounded-2xl p-5 sm:p-6 bg-[#1A1515]/35 border border-[#EAD3CD]/10 space-y-6">
                        <div>
                          <label className={`${lbl} !text-[#d9b0bb]`}>Payment Amount</label>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d9b0bb] font-serif text-3xl">$</span>
                            <input type="number" step="0.01" required value={payForm.amount} max={remainingBalance}
                              onChange={e => setPayForm({ ...payForm, amount: e.target.value })}
                              className="field !pl-11 !text-3xl !font-serif font-semibold" {...inv(payErrors.amount)} />
                          </div>
                          <p className="text-[11px] text-[#CFCBCA]/65 italic text-right mt-1.5">Remaining Balance: ${money(remainingBalance)}</p>
                          {err(payErrors.amount)}
                        </div>

                        <div className="space-y-5">
                          <div>
                            <label className={lbl}>Cardholder Name</label>
                            <input type="text" required value={payForm.cardholder_name} placeholder="James Sterling"
                              onChange={e => setPayForm({ ...payForm, cardholder_name: e.target.value })}
                              className="field" {...inv(payErrors.cardholder_name)} />
                            {err(payErrors.cardholder_name)}
                          </div>

                          <div>
                            <label className={lbl}>Card Number</label>
                            <div className="relative">
                              <input type="text" maxLength={16} required value={payForm.card_number} placeholder="0000 0000 0000 0000"
                                onChange={e => setPayForm({ ...payForm, card_number: e.target.value })}
                                className="field !pr-12 font-mono tracking-widest" {...inv(payErrors.card_number)} />
                              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                <Icon name="lock" size="sm" className="text-[#b58290]/70" />
                              </div>
                            </div>
                            {err(payErrors.card_number)}
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className={lbl}>Expiry (MM/YY)</label>
                              <input type="text" required placeholder="12/26" maxLength={5} value={payForm.expiry_date}
                                onChange={e => setPayForm({ ...payForm, expiry_date: e.target.value })}
                                className="field" {...inv(payErrors.expiry_date)} />
                              {err(payErrors.expiry_date)}
                            </div>
                            <div>
                              <label className={lbl}>CVV</label>
                              <input type="password" required placeholder="***" maxLength={3} value={payForm.cvv}
                                onChange={e => setPayForm({ ...payForm, cvv: e.target.value })}
                                className="field" {...inv(payErrors.cvv)} />
                              {err(payErrors.cvv)}
                            </div>
                          </div>
                        </div>
                      </div>

                      <button type="submit" disabled={submittingPay}
                        className="btn-rose btn-shine press w-full font-bold uppercase tracking-[0.2em] text-[11px] py-5 rounded-full flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed">
                        {submittingPay ? <span className="spinner" aria-hidden="true" /> : <Icon name="checkmark" size="sm" />}
                        {submittingPay ? 'Processing…' : 'Authorize Transaction'}
                      </button>
                      <p className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#CFCBCA]/50">
                        <Icon name="shield-check" size="xs" className="text-[#b58290]" /> Encrypted &amp; protected
                      </p>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="animate-scale-in glass hairline rounded-[1.75rem] p-10 sm:p-14 text-center space-y-4">
                  <div className="animate-glow-pulse mx-auto w-20 h-20 rounded-full flex items-center justify-center text-emerald-300 mb-6 border border-emerald-300/40 bg-emerald-400/10">
                    <Icon name="checkmark" size="lg" />
                  </div>
                  <h2 className="display-md">Booking Fully Paid</h2>
                  <p className="text-[#CFCBCA] max-w-sm mx-auto">This reservation is secured. We look forward to your arrival at {booking.hotel?.name}.</p>
                  <div className="pt-4 flex justify-center"><CtaLink to="/guest/bookings" variant="ghost">Return to Bookings</CtaLink></div>
                </div>
              )}

              {/* Refund Request Section */}
              {amountPaid > 0 && (
                <div className="animate-fade-up glass rounded-[1.75rem] p-6 sm:p-8 space-y-6" style={{ '--i': 3 }}>
                  <header className="flex items-center justify-between border-b border-[#EAD3CD]/10 pb-4">
                    <h3 className="font-serif text-2xl font-semibold text-[#EAD3CD]">Request a Refund</h3>
                    <Icon name="sparkles" size="sm" className="text-[#b58290]" />
                  </header>

                  <p className="text-sm text-[#CFCBCA]/80 leading-relaxed italic">
                    Refunds must be reviewed and approved by the hotel's curators. Please allow up to 48 hours for verification.
                  </p>

                  {refundOk && <Alert variant="success">{refundOk}</Alert>}
                  {refundError && <Alert variant="error">{refundError}</Alert>}

                  <form onSubmit={submitRefund} className="space-y-5">
                    <div>
                      <label className={lbl}>Amount to Refund</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#d9b0bb] font-bold">$</span>
                        <input type="number" step="0.01" required value={refundForm.amount} max={amountPaid}
                          onChange={e => setRefundForm({ ...refundForm, amount: e.target.value })}
                          className="field !pl-9" {...inv(refundErrors.amount)} />
                      </div>
                      {err(refundErrors.amount)}
                    </div>

                    <div>
                      <label className={lbl}>Reason for Request</label>
                      <textarea rows={3} required minLength={10} value={refundForm.reason}
                        placeholder="Please explain why you are requesting a refund..."
                        onChange={e => setRefundForm({ ...refundForm, reason: e.target.value })}
                        className="field resize-none" {...inv(refundErrors.reason)} />
                      {err(refundErrors.reason)}
                    </div>

                    <button type="submit" disabled={submittingRefund}
                      className="press w-full border border-[#A0717F] text-[#d9b0bb] hover:bg-[#A0717F] hover:text-white font-bold uppercase tracking-[0.2em] text-[11px] py-4 rounded-full transition-all disabled:opacity-60">
                      {submittingRefund ? 'Submitting…' : 'Submit Refund Request'}
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Right Column: Booking Summary */}
            <div className="space-y-6">
              <div className="animate-slide-left glass-strong hairline rounded-[1.75rem] p-6 sm:p-7 lg:sticky lg:top-24" style={{ '--i': 3 }}>
                <h3 className="eyebrow mb-6">Reservation Summary</h3>

                <div className="space-y-6">
                  <div className="flex gap-4 items-center">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ background: 'linear-gradient(145deg, #b58290, #4E3B46)' }}>
                      <Icon name="building" size="md" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[#EAD3CD] font-serif text-xl font-semibold leading-tight">{booking.hotel?.name}</h4>
                      <p className="text-xs text-[#CFCBCA]/70 mt-0.5">{booking.hotel?.city}, {booking.hotel?.country}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-5 border-t border-[#EAD3CD]/10">
                    <div>
                      <p className="eyebrow !text-[0.58rem] !text-[#CFCBCA]/55 mb-1">Check-in</p>
                      <p className="text-sm text-[#EAD3CD]">{fmtDate(booking.check_in_date)}</p>
                    </div>
                    <div>
                      <p className="eyebrow !text-[0.58rem] !text-[#CFCBCA]/55 mb-1">Check-out</p>
                      <p className="text-sm text-[#EAD3CD]">{fmtDate(booking.check_out_date)}</p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-5 border-t border-dashed border-[#EAD3CD]/20">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#CFCBCA]/80">Total Cost</span>
                      <span className="text-[#EAD3CD]">${money(booking.total_amount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#CFCBCA]/80">Deposits Paid</span>
                      <span className="text-emerald-300">-${money(amountPaid)}</span>
                    </div>
                    <div className="flex justify-between items-end pt-3 border-t border-[#EAD3CD]/10">
                      <span className="eyebrow">Due Now</span>
                      <span className="font-serif text-4xl font-semibold text-gradient-rose leading-none">${money(remainingBalance)}</span>
                    </div>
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
