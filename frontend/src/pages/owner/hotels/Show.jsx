import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../../../components/Layout'
import Icon from '../../../components/Icon'
import Alert from '../../../components/Alert'
import api from '../../../lib/api'
import { money } from '../format'
import { HotelArt, PageSkeleton, Panel, Pill, btnGhost, btnPrimary, td, th } from '../ui'

// Ports resources/views/owner/hotels/show.blade.php
export default function HotelShow() {
  const { id } = useParams()
  const [hotel, setHotel] = useState(null)
  const [form, setForm] = useState({ name: '', default_hourly_wage: '' })
  const [errors, setErrors] = useState({})
  const [flash, setFlash] = useState(null)

  useEffect(() => {
    api.get(`/owner/hotels/${id}`).then((res) => {
      setHotel(res.data.hotel)
      setForm({ name: res.data.hotel.name ?? '', default_hourly_wage: res.data.hotel.default_hourly_wage ?? '' })
    }).catch(() => {})
  }, [id])

  const submitEdit = async (e) => {
    e.preventDefault()
    setErrors({})
    try {
      const res = await api.patch(`/owner/hotels/${id}/update`, form)
      setHotel(res.data.hotel)
      setFlash('Hotel updated successfully.')
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
    }
  }

  if (!hotel) return <Layout><PageSkeleton rows={3} /></Layout>

  const label = 'block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CFCBCA]/80 mb-2'
  const info = [
    ['Location', `${hotel.city}, ${hotel.country}`],
    ['Email', hotel.email ?? 'N/A'],
    ['Phone', hotel.phone ?? 'N/A'],
  ]

  return (
    <Layout>
      {/* Header Card */}
      <div className="group relative mb-8 overflow-hidden rounded-[2rem] border border-[#EAD3CD]/10 animate-scale-in">
        <div className="absolute inset-0"><HotelArt hotel={hotel} className="h-full w-full" /></div>
        <div className="relative flex min-h-[18rem] flex-col justify-end gap-6 p-6 sm:p-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">Property</p>
            <h1 className="display-lg mt-3 break-words">{hotel.name}</h1>
            <p className="mt-3 text-[#CFCBCA]/90">Manage your hotel information, staff, and rooms</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={`/owner/hotels/${hotel.id}/staff`} className={btnPrimary}>
              <Icon name="user" size="sm" />
              Manage Staff
            </Link>
            <Link to={`/owner/hotels/${hotel.id}/manage`} className={btnGhost}>Manage Rooms</Link>
            <Link to="/owner/hotels" className={btnGhost}>Back to Hotels</Link>
          </div>
        </div>
      </div>

      {flash && <Alert variant="success" className="mb-8">{flash}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">
        {/* Hotel Information Card */}
        <Panel eyebrow="Overview" title="Hotel Information" className="lg:col-span-3" i={1}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
            {info.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <p className="eyebrow !text-[10px]">{k}</p>
                <p className="mt-1.5 text-lg text-[#EAD3CD] break-words">{v}</p>
              </div>
            ))}
            <div>
              <p className="eyebrow !text-[10px]">Status</p>
              <p className="mt-2">
                <Pill tone={hotel.is_verified ? 'green' : 'amber'}>{hotel.is_verified ? 'Verified' : 'Pending'}</Pill>
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="eyebrow !text-[10px]">Address</p>
              <p className="mt-1.5 text-lg text-[#EAD3CD] break-words">{hotel.address ?? 'N/A'}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="eyebrow !text-[10px]">Description</p>
              <p className="mt-1.5 text-[#CFCBCA] leading-relaxed">{hotel.description ?? 'No description provided'}</p>
            </div>
            <div>
              <p className="eyebrow !text-[10px]">Total Rooms</p>
              <p className="mt-1 font-serif text-4xl text-gradient-rose">{hotel.rooms?.length ?? 0}</p>
            </div>
            <div>
              <p className="eyebrow !text-[10px]">Rating</p>
              <p className="mt-1 font-serif text-4xl text-[#EAD3CD]">{hotel.rating ?? 'N/A'}<span className="text-lg text-[#CFCBCA]/70">/5.0</span></p>
            </div>
            <div className="sm:col-span-2">
              <p className="eyebrow !text-[10px]">Default Hourly Wage</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-gradient-rose">
                {hotel.default_hourly_wage ? `$${money(hotel.default_hourly_wage)}/hr` : 'Not set'}
              </p>
            </div>
          </div>
        </Panel>

        {/* Edit Hotel Form (Name + Hourly Wage only) */}
        <Panel eyebrow="Quick Edit" title="Edit Hotel" className="lg:col-span-2 self-start" i={2}>
          <form onSubmit={submitEdit}>
            <div className="space-y-6 mb-8">
              <div>
                <label htmlFor="name" className={label}>Hotel Name</label>
                <input
                  type="text" name="name" id="name" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  aria-invalid={errors.name ? 'true' : undefined}
                  className="field"
                />
                {errors.name && <p className="shake mt-1.5 text-xs text-rose-300">{errors.name[0]}</p>}
              </div>
              <div>
                <label htmlFor="default_hourly_wage" className={label}>Default Hourly Wage ($)</label>
                <input
                  type="number" name="default_hourly_wage" id="default_hourly_wage" value={form.default_hourly_wage}
                  onChange={(e) => setForm({ ...form, default_hourly_wage: e.target.value })}
                  step="0.01" min="0" placeholder="e.g. 15.00"
                  aria-invalid={errors.default_hourly_wage ? 'true' : undefined}
                  className="field"
                />
                <p className="mt-1.5 text-xs text-[#CFCBCA]/60">Staff will see this when browsing hotels to apply</p>
                {errors.default_hourly_wage && <p className="shake mt-1.5 text-xs text-rose-300">{errors.default_hourly_wage[0]}</p>}
              </div>
            </div>
            <button type="submit" className="btn-rose btn-shine press w-full rounded-xl px-6 py-3 text-sm font-semibold tracking-wide">
              Save Changes
            </button>
          </form>
        </Panel>
      </div>

      {/* Staff Section */}
      <Panel
        eyebrow="Team" title="Hotel Staff" className="mb-6" i={3} flush
        action={<Link to={`/owner/hotels/${hotel.id}/staff`} className="link-underline text-sm font-semibold text-[#b58290] hover:text-[#EAD3CD] transition-colors">Full Staff Management →</Link>}
      >
        {hotel.staff?.length > 0 ? (
          <div className="scroll-x">
            <table className="w-full min-w-[40rem] text-left">
              <thead className="border-y border-[#EAD3CD]/10 bg-[#1A1515]/40">
                <tr>
                  {['Name', 'Email', 'Role', 'Hourly Rate', 'Status'].map((h) => <th key={h} className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAD3CD]/10">
                {hotel.staff.filter((s) => !s.banned_at).map((staff) => (
                  <tr key={staff.id} className="transition-colors hover:bg-[#A0717F]/10">
                    <td className={`${td} font-semibold text-[#EAD3CD]`}>{staff.name}</td>
                    <td className={td}>{staff.email}</td>
                    <td className={td}>{staff.pivot.role.charAt(0).toUpperCase() + staff.pivot.role.slice(1)}</td>
                    <td className={`${td} font-semibold text-[#e3b9c4]`}>${money(staff.pivot.hourly_rate)}</td>
                    <td className={td}>
                      <Pill tone={staff.pivot.is_available ? 'green' : 'red'}>{staff.pivot.is_available ? 'Available' : 'Unavailable'}</Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-6 pb-10 pt-4 text-center text-[#CFCBCA]">No staff assigned to this hotel yet.</p>
        )}
      </Panel>

      {/* Receptionists Section */}
      <Panel eyebrow="Front Desk" title="Receptionists" i={4} flush>
        {hotel.receptionists?.length > 0 ? (
          <div className="scroll-x">
            <table className="w-full min-w-[36rem] text-left">
              <thead className="border-y border-[#EAD3CD]/10 bg-[#1A1515]/40">
                <tr>
                  {['Name', 'Email', 'Phone', 'Status'].map((h) => <th key={h} className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAD3CD]/10">
                {hotel.receptionists.filter((r) => r.user && !r.user.banned_at).map((receptionist) => (
                  <tr key={receptionist.id} className="transition-colors hover:bg-[#A0717F]/10">
                    <td className={`${td} font-semibold text-[#EAD3CD]`}>{receptionist.user.name}</td>
                    <td className={td}>{receptionist.user.email}</td>
                    <td className={td}>{receptionist.user.phone ?? 'N/A'}</td>
                    <td className={td}><Pill tone="blue">Active</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-6 pb-10 pt-4 text-center text-[#CFCBCA]">No receptionists assigned to this hotel yet.</p>
        )}
      </Panel>
    </Layout>
  )
}
