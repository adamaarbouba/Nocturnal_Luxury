import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../../../components/Layout'
import Breadcrumbs from '../../../components/Breadcrumbs'
import Icon from '../../../components/Icon'
import api from '../../../lib/api'
import { btnGhost } from '../ui'

const initial = { name: '', email: '', phone: '', description: '', address: '', city: '', country: '' }

// Ports resources/views/owner/hotel-requests/create.blade.php
export default function HotelRequestCreate() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErrors({})
    try {
      await api.post('/owner/hotel-requests', form)
      navigate('/owner/dashboard')
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
    }
  }

  const errorList = Object.values(errors).flat()

  const lbl = 'block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CFCBCA]/80 mb-2'
  const Section = ({ children }) => (
    <div className="divider-ornament mb-8">
      <h3 className="eyebrow !tracking-[0.3em] whitespace-nowrap">{children}</h3>
    </div>
  )

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <Breadcrumbs links={[{ label: 'Owner Dashboard', url: '/owner/dashboard' }, { label: 'New Hotel Request', url: '#' }]} />

        <div className="glass-strong hairline relative overflow-hidden rounded-[2rem] animate-scale-in">
          <div className="animate-aurora pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-[#A0717F]/30 blur-3xl" />

          <div className="relative p-6 sm:p-10 md:p-14">
            <header className="mb-12 text-center">
              <div className="animate-float animate-glow-pulse mx-auto mb-7 inline-flex h-20 w-20 items-center justify-center rounded-full btn-rose">
                <Icon name="building" size="lg" />
              </div>
              <p className="eyebrow">New Property</p>
              <h2 className="display-lg mt-3">Request a New Hotel</h2>
              <p className="mx-auto mt-5 max-w-lg leading-relaxed text-[#CFCBCA]/90">
                Submit your property for review. Our curators will evaluate the proposal to ensure it meets our standards of nocturnal luxury.
              </p>
            </header>

            {errorList.length > 0 && (
              <div className="shake mb-10 flex items-start gap-4 rounded-2xl border border-rose-300/30 bg-rose-500/10 p-5" role="alert">
                <div className="mt-0.5 shrink-0 text-rose-300">
                  <Icon name="close" size="sm" />
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-rose-300">Refinement Required</h3>
                  <ul className="space-y-1 text-sm text-rose-200/85">
                    {errorList.map((err, i) => <li key={i}>{err}</li>)}
                  </ul>
                </div>
              </div>
            )}

            <form onSubmit={submit} className="space-y-14">
              <section>
                <Section>Essential Details</Section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  <div>
                    <label className={lbl}>Hotel Name <span className="text-[#b58290]">*</span></label>
                    <input type="text" value={form.name} onChange={set('name')} required minLength={3} maxLength={255}
                      className="field !py-4" placeholder="The Nocturnal Atelier" />
                  </div>

                  <div>
                    <label className={lbl}>Email Address <span className="text-[#b58290]">*</span></label>
                    <input type="email" value={form.email} onChange={set('email')} required
                      className="field !py-4" placeholder="concierge@atelier.com" />
                  </div>

                  <div>
                    <label className={lbl}>Contact Phone <span className="text-[#b58290]">*</span></label>
                    <input type="tel" value={form.phone} onChange={set('phone')} required
                      className="field !py-4" placeholder="+1 (000) 000-0000" />
                  </div>

                  <div className="md:col-span-2">
                    <label className={lbl}>Property Narrative <span className="text-[10px] font-normal normal-case tracking-normal text-[#CFCBCA]/50">(Optional)</span></label>
                    <textarea rows={4} value={form.description} onChange={set('description')}
                      className="field !py-4 resize-none" placeholder="Describe the architectural soul and atmosphere of the hotel..." />
                  </div>
                </div>
              </section>

              <section>
                <Section>Geographic Atelier</Section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  <div className="md:col-span-2">
                    <label className={lbl}>Street Address <span className="text-[#b58290]">*</span></label>
                    <input type="text" value={form.address} onChange={set('address')} required
                      className="field !py-4" placeholder="Rue de la Paix, 12" />
                  </div>

                  <div>
                    <label className={lbl}>City <span className="text-[#b58290]">*</span></label>
                    <input type="text" value={form.city} onChange={set('city')} required
                      className="field !py-4" placeholder="Paris" />
                  </div>

                  <div>
                    <label className={lbl}>Country <span className="text-[#b58290]">*</span></label>
                    <input type="text" value={form.country} onChange={set('country')} required
                      className="field !py-4" placeholder="France" />
                  </div>
                </div>
              </section>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/owner/dashboard"
                  className={`${btnGhost} flex-1 order-2 sm:order-1 !py-4 text-[11px] font-bold uppercase tracking-[0.2em]`}>
                  Abandon Request
                </Link>
                <button type="submit"
                  className="btn-rose btn-shine press flex-[2] order-1 sm:order-2 inline-flex items-center justify-center gap-3 rounded-xl px-8 py-4 text-[11px] font-bold uppercase tracking-[0.2em]">
                  <Icon name="checkmark" size="sm" />
                  Submit Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}
