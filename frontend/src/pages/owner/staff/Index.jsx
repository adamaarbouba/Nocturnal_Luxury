import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../../../components/Layout'
import Breadcrumbs from '../../../components/Breadcrumbs'
import Icon from '../../../components/Icon'
import Alert from '../../../components/Alert'
import api from '../../../lib/api'
import { PageHeader, PageSkeleton, Panel, Pill, btnGhost, btnPrimary, td, th } from '../ui'

// Ports resources/views/owner/staff/index.blade.php
export default function StaffIndex() {
  const { id } = useParams()
  const [hotel, setHotel] = useState(null)
  const [wages, setWages] = useState({})
  const [flash, setFlash] = useState(null)

  const load = () => api.get(`/owner/hotels/${id}/staff`).then((res) => setHotel(res.data.hotel)).catch(() => {})

  useEffect(() => { load() }, [id])

  const saveWage = async (userId) => {
    try {
      const res = await api.patch(`/owner/hotels/${id}/staff/${userId}/wage`, { hourly_rate: wages[userId] })
      setFlash(res.data.message)
      load()
    } catch (err) {
      setFlash(err.response?.data?.message || 'Error updating wage')
    }
  }

  const removeStaff = async (userId, name) => {
    if (!confirm(`Remove ${name} from this hotel?`)) return
    try {
      const res = await api.delete(`/owner/hotels/${id}/staff/${userId}`)
      setFlash(res.data.message)
      load()
    } catch (err) {
      setFlash(err.response?.data?.message || 'Error removing staff')
    }
  }

  if (!hotel) return <Layout><PageSkeleton rows={2} /></Layout>

  const removeBtn = 'font-semibold text-[#e3b9c4] transition hover:text-rose-300'

  return (
    <Layout>
      <Breadcrumbs links={[
        { label: 'Owner Dashboard', url: '/owner/dashboard' },
        { label: hotel.name, url: `/owner/hotels/${hotel.id}` },
        { label: 'Staff', url: '#' },
      ]} />

      <PageHeader
        eyebrow="Team"
        title={`Staff — ${hotel.name}`}
        subtitle="Manage staff members assigned to this hotel"
        actions={
          <>
            <Link to="/owner/staff/applications" className={btnPrimary}>
              <Icon name="user" className="w-4 h-4" /> View Applications
            </Link>
            <Link to={`/owner/hotels/${hotel.id}`} className={btnGhost}>← Back to Hotel</Link>
          </>
        }
      />

      {flash && <Alert variant="success" className="mb-6">{flash}</Alert>}

      {/* Freelance Staff (Cleaners & Inspectors) */}
      <Panel eyebrow="Freelance" title="Freelance Staff (Cleaners & Inspectors)" className="mb-8" flush i={1}>
        {hotel.staff?.length > 0 ? (
          <div className="scroll-x">
            <table className="w-full min-w-[52rem] text-left">
              <thead className="border-y border-[#EAD3CD]/10 bg-[#1A1515]/40">
                <tr>
                  {['Name', 'Email', 'Role', 'Hourly Rate', 'Status'].map((h) => <th key={h} className={th}>{h}</th>)}
                  <th className={`${th} text-center`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAD3CD]/10">
                {hotel.staff.map((staff) => (
                  <tr key={staff.id} className="transition-colors hover:bg-[#A0717F]/10">
                    <td className={`${td} font-semibold text-[#EAD3CD]`}>{staff.name}</td>
                    <td className={td}>{staff.email}</td>
                    <td className={td}>
                      <Pill tone={staff.pivot.role === 'cleaner' ? 'blue' : 'violet'}>
                        {staff.pivot.role.charAt(0).toUpperCase() + staff.pivot.role.slice(1)}
                      </Pill>
                    </td>
                    <td className={td}>
                      <div className="flex items-center gap-2">
                        <span>$</span>
                        <input type="number" step="0.01" min="0"
                          defaultValue={staff.pivot.hourly_rate}
                          onChange={(e) => setWages({ ...wages, [staff.id]: e.target.value })}
                          className="field !w-24 !px-3 !py-1.5 !text-sm" />
                        <button onClick={() => saveWage(staff.id)} className="press rounded-lg border border-[#b58290]/40 bg-[#A0717F]/15 px-3 py-1.5 text-xs font-semibold text-[#EAD3CD] transition hover:bg-[#A0717F]/35">
                          Save
                        </button>
                      </div>
                    </td>
                    <td className={td}>
                      <Pill tone={staff.pivot.is_available ? 'green' : 'red'}>{staff.pivot.is_available ? 'Available' : 'Unavailable'}</Pill>
                    </td>
                    <td className={`${td} text-center`}>
                      <button onClick={() => removeStaff(staff.id, staff.name)} className={removeBtn}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 pb-12 pt-4 text-center">
            <p className="text-[#CFCBCA]">No freelance staff assigned yet. Staff can apply from their dashboards.</p>
          </div>
        )}
      </Panel>

      {/* Receptionists */}
      <Panel eyebrow="Front Desk" title="Receptionists" flush i={2}>
        {hotel.receptionists?.length > 0 ? (
          <div className="scroll-x">
            <table className="w-full min-w-[40rem] text-left">
              <thead className="border-y border-[#EAD3CD]/10 bg-[#1A1515]/40">
                <tr>
                  {['Name', 'Email', 'Phone', 'Status'].map((h) => <th key={h} className={th}>{h}</th>)}
                  <th className={`${th} text-center`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAD3CD]/10">
                {hotel.receptionists.filter((r) => r.user && !r.user.banned_at).map((receptionist) => (
                  <tr key={receptionist.id} className="transition-colors hover:bg-[#A0717F]/10">
                    <td className={`${td} font-semibold text-[#EAD3CD]`}>{receptionist.user.name}</td>
                    <td className={td}>{receptionist.user.email}</td>
                    <td className={td}>{receptionist.user.phone ?? 'N/A'}</td>
                    <td className={td}><Pill tone="blue">Active</Pill></td>
                    <td className={`${td} text-center`}>
                      <button onClick={() => removeStaff(receptionist.user.id, receptionist.user.name)} className={removeBtn}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 pb-12 pt-4 text-center">
            <p className="text-[#CFCBCA]">No receptionists assigned yet. Receptionists can apply from their dashboards.</p>
          </div>
        )}
      </Panel>
    </Layout>
  )
}
