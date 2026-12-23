import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import Alert from '../../components/Alert'
import api from '../../lib/api'
import { Aurora, ErrorState, Label, Modal, PageHeader, PageSkeleton, Pill } from './ui'

const fmtDate = (s) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const ucfirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '')

export default function UserShow() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [flash, setFlash] = useState(null)
  const [banModalOpen, setBanModalOpen] = useState(false)

  const load = () => api.get(`/admin/users/${id}`).then((res) => setData(res.data)).catch(() => setData({ error: true }))
  useEffect(() => { load() }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setBanModalOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  if (!data) return <Layout><Aurora /><PageSkeleton rows={3} label="Loading user" /></Layout>
  if (data.error) return <Layout><ErrorState>Failed to load user.</ErrorState></Layout>

  const { user, hotelInfo } = data
  const slug = user.role?.slug

  const act = async (action) => {
    try {
      const res = await api.post(`/admin/users/${id}/${action}`)
      setFlash({ variant: 'success', message: res.data.message })
      setBanModalOpen(false)
      load()
    } catch (err) {
      setFlash({ variant: 'error', message: err.response?.data?.message ?? 'Action failed.' })
      setBanModalOpen(false)
    }
  }

  const hotelCard = 'group surface-raised rounded-2xl p-5 hover:border-[#b58290]/50 transition-all duration-300 relative overflow-hidden'
  const accentBar = <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#b58290] opacity-0 group-hover:opacity-100 transition-opacity"></div>

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10 max-w-6xl mx-auto">
        <Breadcrumbs links={[
          { label: 'Admin Dashboard', url: '/admin' },
          { label: 'User Directory', url: '/admin/users' },
          { label: 'User Dossier', url: '#' },
        ]} />

        {flash && <Alert variant={flash.variant} className="mb-8">{flash.message}</Alert>}

        <PageHeader eyebrow="Identity Dossier" title={user.name} subtitle={`System Member Since ${fmtDate(user.created_at)}`}>
          {user.banned_at ? (
            <Pill tone="rejected">Sanctioned</Pill>
          ) : (
            <Pill tone="approved" pulse>Active</Pill>
          )}
          {user.banned_at ? (
            <button
              type="button"
              onClick={() => act('unban')}
              className="press btn-shine inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-[11px] font-bold uppercase text-[#EAD3CD] bg-[#EAD3CD]/8 border border-[#EAD3CD]/20 hover:border-[#b58290]/60 hover:bg-[#A0717F]/15 transition-all"
              style={{ letterSpacing: '0.2em' }}
            >
              <Icon name="shield-check" size="sm" className="w-4! h-4! text-[#b58290]" />
              Restore Access
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setBanModalOpen(true)}
              className="btn-rose btn-shine press inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-[11px] font-bold uppercase"
              style={{ letterSpacing: '0.2em' }}
            >
              <Icon name="shield-exclamation" size="sm" className="w-4! h-4!" />
              Sanction User
            </button>
          )}
        </PageHeader>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="glass hairline hover-lift card-glow rounded-3xl p-8 relative overflow-hidden group animate-fade-up" style={{ '--i': 2 }}>
                <Label className="mb-3">Classification</Label>
                <p className="font-serif text-4xl font-semibold text-gradient-rose">{ucfirst(slug)}</p>
                <Icon name="star" className="absolute bottom-6 right-6 w-9! h-9! text-[#b58290]/25 group-hover:scale-110 transition-transform duration-500" />
              </div>
              <div className="glass hairline hover-lift card-glow rounded-3xl p-8 relative overflow-hidden group animate-fade-up" style={{ '--i': 3 }}>
                <Label className="mb-3">Record Identifier</Label>
                <p className="font-serif text-4xl font-semibold text-[#EAD3CD]">#{String(user.id).padStart(5, '0')}</p>
                <Icon name="identification" className="absolute bottom-6 right-6 w-9! h-9! text-[#b58290]/25 group-hover:scale-110 transition-transform duration-500" />
              </div>
            </div>

            <section className="glass-strong hairline rounded-3xl p-8 lg:p-12 relative overflow-hidden animate-fade-up" style={{ '--i': 4 }}>
              <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#A0717F]/15 blur-3xl" />
              <h2 className="divider-ornament font-serif text-2xl font-semibold text-[#EAD3CD] mb-10 relative">Contact Registry</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-9 relative">
                <div className="flex gap-4">
                  <span className="w-11 h-11 shrink-0 rounded-xl surface-raised flex items-center justify-center text-[#b58290]"><Icon name="mail" className="w-5! h-5!" /></span>
                  <div className="min-w-0">
                    <Label className="mb-1.5">Electronic Mail</Label>
                    <p className="text-sm font-medium text-[#EAD3CD] break-words">{user.email}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <span className="w-11 h-11 shrink-0 rounded-xl surface-raised flex items-center justify-center text-[#b58290]"><Icon name="phone" className="w-5! h-5!" /></span>
                  <div>
                    <Label className="mb-1.5">Telephone Number</Label>
                    <p className="text-sm font-medium text-[#EAD3CD]">{user.phone ?? 'Unregistered'}</p>
                  </div>
                </div>
                <div className="flex gap-4 md:col-span-2">
                  <span className="w-11 h-11 shrink-0 rounded-xl surface-raised flex items-center justify-center text-[#b58290]"><Icon name="location" className="w-5! h-5!" /></span>
                  <div>
                    <Label className="mb-1.5">Physical Address</Label>
                    <p className="text-sm font-medium text-[#EAD3CD]">{user.address ?? 'Unregistered'}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 space-y-8">
            {slug === 'owner' && (
              <section className="glass hairline rounded-3xl p-7 animate-fade-up" style={{ '--i': 3 }}>
                <h2 className="font-serif text-2xl font-semibold text-[#EAD3CD] mb-6 flex items-center gap-3">
                  <Icon name="building-office" className="w-5! h-5! text-[#b58290]" />
                  Portfolio
                </h2>

                {hotelInfo && hotelInfo.length > 0 ? (
                  <div className="space-y-4">
                    {hotelInfo.map((hotel) => (
                      <div key={hotel.id} className={hotelCard}>
                        {accentBar}
                        <div className="flex justify-between items-start gap-3 mb-3">
                          <div className="min-w-0">
                            <p className="font-serif font-semibold text-[#EAD3CD] text-xl leading-tight">{hotel.name}</p>
                            <p className="text-[10px] text-[#CFCBCA]/60 uppercase mt-1" style={{ letterSpacing: '0.18em' }}>{hotel.rooms?.length ?? 0} Suites</p>
                          </div>
                          <Pill tone={hotel.verified ? 'approved' : 'pending'}>{hotel.verified ? 'Verified' : 'Pending'}</Pill>
                        </div>
                        <Link to={`/admin/hotels/${hotel.id}`} className="link-underline text-[10px] font-bold uppercase text-[#b58290] hover:text-[#EAD3CD] transition-colors" style={{ letterSpacing: '0.2em' }}>
                          View Property →
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 px-4 border border-dashed border-[#EAD3CD]/15 rounded-2xl bg-[#1A1515]/30">
                    <p className="text-[11px] uppercase text-[#CFCBCA]/60" style={{ letterSpacing: '0.12em' }}>No properties registered to this portfolio.</p>
                  </div>
                )}
              </section>
            )}

            {(slug === 'receptionist' || slug === 'cleaner' || slug === 'inspector') && (
              <section className="glass hairline rounded-3xl p-7 animate-fade-up" style={{ '--i': 3 }}>
                <h2 className="font-serif text-2xl font-semibold text-[#EAD3CD] mb-6 flex items-center gap-3">
                  <Icon name="briefcase" className="w-5! h-5! text-[#b58290]" />
                  Assignment
                </h2>

                {hotelInfo ? (
                  /* ponytail: receptionist gets a single hotel object; cleaner/inspector get an array — render each like the blade does */
                  (Array.isArray(hotelInfo) ? hotelInfo : [hotelInfo]).map((hotel) => (
                    <div key={hotel.id} className={`${hotelCard} p-6 mb-4 last:mb-0`}>
                      {accentBar}
                      <Label className="mb-1">Stationed At</Label>
                      <p className="font-serif font-semibold text-[#EAD3CD] text-2xl mb-1">{hotel.name}</p>
                      <p className="text-[11px] text-[#CFCBCA]/60 uppercase mb-5" style={{ letterSpacing: '0.16em' }}>{hotel.location ?? hotel.city}</p>

                      <Link to={`/admin/hotels/${hotel.id}`} className="press btn-shine text-[10px] font-bold uppercase text-[#EAD3CD] bg-[#EAD3CD]/8 border border-[#EAD3CD]/15 hover:bg-[#A0717F]/25 hover:border-[#b58290]/50 px-4 py-3 rounded-xl transition-colors w-full flex justify-center" style={{ letterSpacing: '0.2em' }}>
                        View Property
                      </Link>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 px-4 border border-dashed border-[#EAD3CD]/15 rounded-2xl bg-[#1A1515]/30">
                    <p className="text-[11px] uppercase text-[#CFCBCA]/60" style={{ letterSpacing: '0.12em' }}>This staff member is currently unassigned.</p>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Ban Confirmation Modal */}
      {banModalOpen && (
        <Modal onClose={() => setBanModalOpen(false)}>
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Icon name="shield-exclamation" className="w-24! h-24! text-[#b58290]" />
          </div>

          <h2 className="font-serif text-3xl font-semibold text-[#EAD3CD] mb-4 relative">Sanction Member</h2>
          <p className="text-sm text-[#CFCBCA] mb-8 leading-relaxed relative">
            Are you certain you wish to revoke access for <strong className="text-[#EAD3CD]">{user.name}</strong>? This action will immediately suspend their privileges within the Nocturnal Luxury network.
          </p>
          <div className="flex gap-3 relative">
            <button
              type="button"
              onClick={() => setBanModalOpen(false)}
              className="press flex-1 px-6 py-4 border border-[#EAD3CD]/15 text-[#CFCBCA] rounded-xl hover:bg-[#EAD3CD]/8 hover:text-[#EAD3CD] transition-all duration-300 text-[11px] font-bold uppercase"
              style={{ letterSpacing: '0.18em' }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => act('ban')}
              className="btn-rose btn-shine press flex-1 px-6 py-4 rounded-xl text-[11px] font-bold uppercase"
              style={{ letterSpacing: '0.18em' }}
            >
              Confirm Ban
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
