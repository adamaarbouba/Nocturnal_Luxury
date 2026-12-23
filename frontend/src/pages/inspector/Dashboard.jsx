import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import ErrorState from '../../components/ErrorState'
import { loadErrorMessage } from '../../lib/errors'
import { useAuth } from '../../context/AuthContext'
import { Aurora, Avatar, CountUp, EmptyState, Label, PageHeader, PageSkeleton, Pill } from '../admin/ui'

// Ports resources/views/inspector/dashboard.blade.php
export default function InspectorDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [rooms, setRooms] = useState([])
  const [staffRoles, setStaffRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    api.get('/inspector/dashboard').then(res => {
      const { staffRoles, roomsNeedingInspection } = res.data
      if (!staffRoles.length) { navigate('/staff/hotels'); return }
      setStaffRoles(staffRoles)
      setRooms(roomsNeedingInspection)
    }).catch(err => setError(loadErrorMessage(err))).finally(() => setLoading(false))
  }, [navigate])

  useEffect(() => { load() }, [load])

  if (error) return <Layout><Aurora /><ErrorState message={error} onRetry={load} /></Layout>
  if (loading) return <Layout><Aurora /><PageSkeleton cards={3} rows={2} label="Loading inspections" /></Layout>
  if (!staffRoles.length) return null

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10">
        <Breadcrumbs links={[{ label: 'Inspector Dashboard', url: '/inspector/dashboard' }]} />

        <PageHeader eyebrow="Quality Control" title="Inspection Hub" subtitle="Review and adjudicate rooms processed by the cleaning staff" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          <div className="glass hairline hover-lift card-glow group rounded-3xl p-8 relative overflow-hidden animate-fade-up" style={{ '--i': 2 }}>
            <Icon name="clipboard-check" className="absolute top-5 right-5 w-16! h-16! text-[#b58290] opacity-15 group-hover:opacity-30 transition-opacity" />
            <div className="relative">
              <p className="font-serif text-6xl font-semibold text-gradient-rose leading-none mb-3"><CountUp value={rooms.length} duration={900} /></p>
              <Label>Pending Inspections</Label>
            </div>
          </div>

          <div className="glass hairline hover-lift card-glow group rounded-3xl p-8 relative overflow-hidden animate-fade-up" style={{ '--i': 3 }}>
            <Icon name="checkmark" className="absolute top-5 right-5 w-16! h-16! text-[#EAD3CD] opacity-10 group-hover:opacity-20 transition-opacity" />
            <div className="relative">
              <p className="font-serif text-4xl font-semibold text-[#EAD3CD] leading-none mb-3 mt-2">{rooms.length > 0 ? 'Action Required' : 'Cleared'}</p>
              <Label>Current Priority</Label>
            </div>
          </div>

          <div className="surface-raised hairline rounded-3xl p-8 relative overflow-hidden animate-fade-up flex items-center gap-4 min-w-0" style={{ '--i': 4 }}>
            <Avatar name={user?.name} size="lg" />
            <div className="min-w-0">
              <div className="font-serif text-2xl font-semibold text-[#EAD3CD] truncate">{user?.name}</div>
              <Label className="mt-1">Active Inspector</Label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 mb-6">
          <h3 className="font-serif text-3xl font-semibold text-[#EAD3CD]">Inspection Queue</h3>
          {rooms.length > 0 && <Pill tone="rose">{rooms.length} Pending</Pill>}
        </div>

        {rooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-12">
            {rooms.map((room, i) => {
              const lastCleaning = room.cleaning_logs?.[0]
              const cleanerName = lastCleaning?.user?.name
              return (
                <article key={room.id} className="glass hairline hover-lift card-glow rounded-3xl p-7 flex flex-col relative overflow-hidden animate-fade-up" style={{ '--i': Math.min(i, 8) }}>
                  <div className="flex items-start justify-between gap-3 mb-6">
                    <div className="min-w-0">
                      <Label className="mb-2 truncate">{room.hotel.name}</Label>
                      <p className="font-serif text-4xl font-semibold text-[#EAD3CD] leading-none">Room #{room.room_number}</p>
                    </div>
                    <Pill tone="pending" pulse>Pending Review</Pill>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pb-6 mb-6 border-b border-[#EAD3CD]/10">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[#CFCBCA]/55 mb-1" style={{ letterSpacing: '0.2em' }}>Classification</p>
                      <p className="text-sm text-[#EAD3CD] capitalize">{room.room_type}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[#CFCBCA]/55 mb-1" style={{ letterSpacing: '0.2em' }}>Artisan</p>
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar name={cleanerName || 'U'} size="sm" />
                        <p className="text-sm text-[#EAD3CD] truncate">{cleanerName || 'Unassigned'}</p>
                      </div>
                    </div>
                  </div>

                  <Link to={`/inspector/rooms/${room.id}/inspect`}
                    className="btn-rose btn-shine press mt-auto w-full text-center px-5 py-3.5 rounded-xl text-[11px] font-bold uppercase flex items-center justify-center gap-2" style={{ letterSpacing: '0.2em' }}>
                    Begin Audit <Icon name="arrow-right" className="w-4! h-4!" />
                  </Link>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="glass hairline rounded-3xl mb-12">
            <EmptyState icon="sparkles" title="All Clear">There are currently no rooms awaiting inspection. Everything is in order throughout the properties.</EmptyState>
          </div>
        )}
      </div>
    </Layout>
  )
}
