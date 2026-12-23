import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Alert from '../../components/Alert'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { money, fmtDate, pad5, PageHeader, PageSkeleton, Section, Label, FieldLabel, FieldError, BackLink, CountUp } from './util'

export default function PaymentsForm() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [type, setType] = useState('payment')
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [flash, setFlash] = useState(null)
  const navigate = useNavigate()
  const { user } = useAuth()

  const load = () =>
    api.get(`/receptionist/bookings/${id}/payment`).then((res) => {
      setData(res.data)
      setAmount(res.data.remainingBalance > 0 ? String(res.data.remainingBalance) : '')
    })

  useEffect(() => { load() }, [id])

  if (!data) return <Layout><PageSkeleton stats={2} rows={2} /></Layout>
  const { booking, hotel, amountPaid, amountRefunded, amountNetPaid, remainingBalance } = data

  const submit = async (e) => {
    e.preventDefault()
    setErrors({})
    setError(null)
    try {
      const res = await api.post(`/receptionist/bookings/${id}/payment`, { amount, type, notes })
      setFlash({ variant: 'success', message: res.data.message })
      setNotes('')
      load()
    } catch (err) {
      if (err.response?.status === 422 && err.response.data.errors) setErrors(err.response.data.errors)
      else setError(err.response?.data?.message ?? 'Error recording payment.')
    }
  }

  const deletePayment = async (paymentId) => {
    if (!window.confirm('Revoke this transaction logging?')) return
    try {
      const res = await api.delete(`/receptionist/bookings/${id}/payments/${paymentId}`)
      setFlash({ variant: 'success', message: res.data.message })
      load()
    } catch (err) {
      setError(err.response?.data?.message ?? 'Error deleting payment.')
    }
  }

  const pct = booking.total_amount > 0 ? Math.max(0, Math.min(100, (Number(amountNetPaid ?? 0) / Number(booking.total_amount)) * 100)) : 0
  const log = booking.payments ?? []

  return (
    <Layout>
      <Breadcrumbs links={[
        { label: 'Receptionist Dashboard', url: '/receptionist/dashboard' },
        { label: 'Bookings', url: '/receptionist/bookings' },
        { label: `Folio #${pad5(booking.id)}`, url: `/receptionist/bookings/${booking.id}` },
        { label: 'Settle Account', url: '#' },
      ]} />

      <PageHeader eyebrow={<>Folio #{pad5(booking.id)} &mdash; {hotel.name}</>} title="Settle Account">
        <BackLink to={`/receptionist/bookings/${booking.id}`}>Return to Folio</BackLink>
      </PageHeader>

      {flash && <div className="mb-8"><Alert variant={flash.variant}>{flash.message}</Alert></div>}
      {error && (
        <div className="mb-8 shake"><Alert variant="error">&#10007; {error}</Alert></div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        <div className="lg:col-span-3 space-y-8 min-w-0">
          <Section i={0} icon="user" title="Guest Identifiers">
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2 sm:col-span-1"><Label>Guest Name</Label><p className="font-serif text-2xl text-[#EAD3CD]">{booking.user.name}</p></div>
              <div className="col-span-2 sm:col-span-1 min-w-0"><Label>Email</Label><p className="text-sm text-[#CFCBCA] break-all">{booking.user.email}</p></div>
              <div><Label>Arrival</Label><p className="text-sm font-semibold text-[#EAD3CD]">{fmtDate(booking.check_in_date)}</p></div>
              <div><Label>Departure</Label><p className="text-sm font-semibold text-[#EAD3CD]">{fmtDate(booking.check_out_date)}</p></div>
            </div>
          </Section>

          <Section i={1} icon="lock" title="Transaction Capture" className="glass-strong">
            <div className="flex items-center gap-2 -mt-3 mb-6 text-[11px] uppercase font-semibold text-emerald-300/90" style={{ letterSpacing: '0.16em' }}>
              <Icon name="shield-check" size="sm" /> Secure ledger entry
            </div>

            <form onSubmit={submit} className="space-y-7">
              <div>
                <FieldLabel>Mode of Transaction</FieldLabel>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[['payment', 'Record Payment'], ['refund', 'Issue Refund']].map(([val, label]) => (
                    <label key={val} className={`press flex items-center gap-3 cursor-pointer p-4 rounded-2xl border transition-all duration-300 ${type === val ? 'bg-[#A0717F]/20 border-[#d9a9b5] shadow-[0_12px_30px_-16px_rgba(160,113,127,0.9)]' : 'bg-[#1A1515]/30 border-[#EAD3CD]/12 hover:border-[#b58290]/50'}`}>
                      <input type="radio" name="type" value={val} checked={type === val} onChange={() => setType(val)} className="sr-only" />
                      <span className={`w-5 h-5 rounded-full border-2 inline-flex items-center justify-center shrink-0 transition-colors ${type === val ? 'border-[#d9a9b5]' : 'border-[#EAD3CD]/30'}`}>
                        <span className={`w-2.5 h-2.5 rounded-full bg-[#d9a9b5] transition-transform duration-300 ${type === val ? 'scale-100' : 'scale-0'}`} />
                      </span>
                      <span className={`text-sm font-bold uppercase tracking-wider ${type === val ? 'text-[#EAD3CD]' : 'text-[#CFCBCA]'}`}>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap justify-between items-end gap-2 mb-2">
                  <FieldLabel>Transaction Amount</FieldLabel>
                  <span className="text-xs font-medium text-[#CFCBCA]/55 mb-2">
                    {remainingBalance > 0 ? `(Max Allowed: $${money(remainingBalance)})` : '(Account is fully paid)'}
                  </span>
                </div>
                <div className="flex items-center rounded-2xl border border-[#EAD3CD]/15 bg-[#1A1515]/40 px-4 py-2 transition-all focus-within:border-[#b58290] focus-within:shadow-[0_0_0_4px_rgba(160,113,127,0.18)]">
                  <span className="pr-3 font-serif text-4xl text-gradient-rose">$</span>
                  <input type="number" step="0.01" min="0" placeholder="0.00" disabled={remainingBalance <= 0}
                    value={amount} onChange={(e) => setAmount(e.target.value)} required
                    aria-invalid={errors.amount ? 'true' : undefined}
                    className="w-full min-w-0 bg-transparent font-serif text-4xl sm:text-5xl text-[#EAD3CD] placeholder-[#CFCBCA]/30 focus:outline-none disabled:opacity-50" />
                </div>
                <FieldError>{errors.amount?.[0]}</FieldError>
              </div>

              <div>
                <FieldLabel>Internal Memo / Remarks</FieldLabel>
                <textarea maxLength={500} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Card ending in 4242 processed..." className="field resize-none" />
              </div>

              <div className="pt-6 border-t border-[#EAD3CD]/10">
                <button type="submit" disabled={remainingBalance <= 0}
                  className="btn-rose btn-shine press w-full flex items-center justify-center gap-2 py-4 rounded-full text-sm font-bold uppercase disabled:opacity-50 disabled:cursor-not-allowed" style={{ letterSpacing: '0.12em' }}>
                  <Icon name="lock" size="sm" /> Finalize Transaction
                </button>
                <p className="mt-3 text-center text-[11px] text-[#CFCBCA]/50">Every entry is signed with your staff account and recorded in the ledger.</p>
              </div>
            </form>
          </Section>
        </div>

        <div className="lg:col-span-2 space-y-8 min-w-0">
          <Section i={2} title="Ledger Overview">
            <div className="space-y-4">
              <div className="rounded-2xl p-5 bg-[#1A1515]/30 border border-[#A0717F]/25">
                <Label>Total Billing Target</Label>
                <p className="font-serif text-5xl text-[#EAD3CD] leading-none">${money(booking.total_amount)}</p>
                <div className="mt-4 h-1.5 rounded-full bg-[#EAD3CD]/10 overflow-hidden" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin="0" aria-valuemax="100">
                  <div className="h-full rounded-full line-grow" style={{ width: `${pct}%`, background: 'var(--rose-gold)' }} />
                </div>
                <p className="mt-2 text-[11px] text-[#CFCBCA]/55"><CountUp value={Math.round(pct)} />% realized</p>
              </div>

              <div className="rounded-2xl p-5 bg-[#1A1515]/30 border border-[#EAD3CD]/8">
                <div className="flex justify-between mb-3">
                  <span className="text-sm font-semibold uppercase tracking-wider text-[#CFCBCA]">Collected</span>
                  <span className="font-bold text-emerald-300">${money(amountPaid)}</span>
                </div>
                {amountRefunded > 0 && (
                  <div className="flex justify-between mb-3">
                    <span className="text-sm font-semibold uppercase tracking-wider text-[#CFCBCA]">Refunded</span>
                    <span className="font-bold text-amber-300">-${money(amountRefunded)}</span>
                  </div>
                )}
                {amountNetPaid > 0 && (
                  <div className="flex justify-between pt-3 border-t border-[#EAD3CD]/10">
                    <span className="text-sm font-semibold uppercase tracking-wider text-[#e3b9c4]">Net Realized</span>
                    <span className="font-bold text-[#e3b9c4]">${money(amountNetPaid)}</span>
                  </div>
                )}
              </div>

              {remainingBalance > 0 ? (
                <div className="rounded-2xl p-5 bg-rose-500/10 border border-rose-300/30">
                  <p className="text-[11px] font-bold uppercase text-rose-300 mb-1" style={{ letterSpacing: '0.18em' }}>Outstanding Balance</p>
                  <p className="font-serif text-5xl text-rose-300 leading-none">${money(remainingBalance)}</p>
                </div>
              ) : (
                <div className="rounded-2xl p-5 bg-emerald-400/10 border border-emerald-300/30 animate-scale-in">
                  <p className="text-[11px] font-bold uppercase text-emerald-300 mb-1" style={{ letterSpacing: '0.18em' }}>Account Status</p>
                  <p className="font-serif text-5xl text-emerald-300 leading-none flex items-center gap-3"><Icon name="check-circle" size="xl" /> Settled</p>
                </div>
              )}
            </div>
          </Section>

          <Section i={3} title="Transaction Log">
            {log.length > 0 ? (
              <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1 stagger">
                {log.map((payment) => {
                  const isPay = payment.type === 'payment'
                  return (
                    <div key={payment.id} className={`rounded-2xl p-4 border bg-[#1A1515]/30 ${isPay ? 'border-emerald-300/25' : 'border-rose-300/25'}`}>
                      <div className="flex justify-between items-start gap-3 mb-3">
                        <div>
                          <p className={`font-bold text-sm uppercase tracking-wider ${isPay ? 'text-emerald-300' : 'text-rose-300'}`}>{isPay ? 'Payment' : 'Refund'}</p>
                          <p className="text-xs mt-1 text-[#CFCBCA]/55">
                            {new Date(payment.payment_date).toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                          </p>
                        </div>
                        <span className={`font-serif text-2xl ${isPay ? 'text-emerald-300' : 'text-rose-300'}`}>{isPay ? '+' : '-'}${money(payment.amount)}</span>
                      </div>

                      {payment.notes && <p className="text-sm italic mb-3 text-[#CFCBCA] break-words">"{payment.notes}"</p>}

                      <div className="flex justify-between items-center gap-3 pt-3 border-t border-[#EAD3CD]/10">
                        <div className="flex items-center gap-2 min-w-0">
                          <Icon name="user" size="xs" className="text-[#CFCBCA]/50 shrink-0" />
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#CFCBCA]/55 truncate">{payment.processed_by_user?.name ?? payment.processedBy?.name}</span>
                        </div>
                        {payment.processed_by === user?.id && (
                          <button type="button" onClick={() => deletePayment(payment.id)} className="text-xs uppercase font-bold text-rose-300 hover:text-rose-200 transition-colors" style={{ letterSpacing: '0.1em' }}>
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="rounded-2xl p-8 text-center bg-[#1A1515]/30 border border-[#EAD3CD]/10">
                <Icon name="file" size="lg" className="mx-auto mb-3 text-[#b58290]/60 animate-float" />
                <p className="text-sm italic text-[#CFCBCA]/60">No financial operations have been securely logged.</p>
              </div>
            )}
          </Section>
        </div>
      </div>
    </Layout>
  )
}
