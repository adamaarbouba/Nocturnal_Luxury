import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import Breadcrumbs from '../../components/Breadcrumbs'
import Icon from '../../components/Icon'
import api from '../../lib/api'
import ErrorState from '../../components/ErrorState'
import { loadErrorMessage } from '../../lib/errors'
import { Aurora, CountUp, EmptyState, Label, PageHeader, PageSkeleton, Pill } from '../admin/ui'

// Ports resources/views/cleaner/dashboard.blade.php
export default function CleanerDashboard() {
  const navigate = useNavigate()
  const [staffRoles, setStaffRoles] = useState([])
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    api.get('/cleaner/dashboard').then(res => {
      const { staffRoles, roomsNeedsCleaning } = res.data
      if (!staffRoles.length) { navigate('/staff/hotels'); return }
      setStaffRoles(staffRoles)
      setRooms(roomsNeedsCleaning)
    }).catch(err => setError(loadErrorMessage(err))).finally(() => setLoading(false))
  }, [navigate])

  useEffect(() => { load() }, [load])

  if (error) return <Layout><Aurora /><ErrorState message={error} onRetry={load} /></Layout>
  if (loading) return <Layout><Aurora /><PageSkeleton cards={0} rows={3} label="Loading tasks" /></Layout>
  if (!staffRoles.length) {
    return (
      <Layout>
        <Aurora />
        <div className="relative z-10 glass hairline rounded-3xl">
          <EmptyState icon="briefcase" title="No assignment yet">You have not been assigned to any hotel yet.</EmptyState>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <Aurora />
      <div className="relative z-10">
        <Breadcrumbs links={[{ label: 'Cleaner Dashboard', url: '/cleaner/dashboard' }]} />

        <PageHeader eyebrow="Housekeeping" title="Assigned Cleaning Tasks">
          <div className="glass hairline rounded-2xl px-7 py-4 flex items-center gap-5">
            <span className="w-12 h-12 rounded-xl btn-rose inline-flex items-center justify-center"><Icon name="sparkles" className="w-6! h-6!" /></span>
            <div>
              <Label>Rooms Needing Cleaning</Label>
              <p className="font-serif text-4xl font-semibold text-gradient-rose leading-none mt-1"><CountUp value={rooms.length} duration={900} /></p>
            </div>
          </div>
        </PageHeader>

        {rooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {rooms.map((room, i) => {
              const lastGuest = room.booking_items?.at(-1)?.booking?.user?.name
              return (
                <article key={room.id} className="glass hairline hover-lift card-glow rounded-3xl p-7 flex flex-col relative overflow-hidden animate-fade-up" style={{ '--i': Math.min(i, 8) }}>
                  <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-[#A0717F]/15 blur-3xl" />
                  <div className="relative flex items-start justify-between gap-3 mb-6">
                    <div className="min-w-0">
                      <Label className="mb-2 truncate">{room.hotel.name}</Label>
                      <p className="font-serif text-5xl font-semibold text-[#EAD3CD] leading-none">{room.room_number}</p>
                    </div>
                    <Pill tone="pending" pulse>Cleaning</Pill>
                  </div>

                  <dl className="relative grid grid-cols-2 gap-4 pb-6 mb-6 border-b border-[#EAD3CD]/10">
                    <div>
                      <dt className="text-[10px] font-bold uppercase text-[#CFCBCA]/55" style={{ letterSpacing: '0.2em' }}>Room Type</dt>
                      <dd className="text-sm text-[#EAD3CD] mt-1 capitalize">{room.room_type}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-bold uppercase text-[#CFCBCA]/55" style={{ letterSpacing: '0.2em' }}>Capacity</dt>
                      <dd className="text-sm text-[#EAD3CD] mt-1">{room.capacity} guests</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-[10px] font-bold uppercase text-[#CFCBCA]/55" style={{ letterSpacing: '0.2em' }}>Last Guest</dt>
                      <dd className="text-sm text-[#EAD3CD] mt-1">{lastGuest || '—'}</dd>
                    </div>
                  </dl>

                  <Link to={`/cleaner/rooms/${room.id}/complete`}
                    className="btn-rose btn-shine press relative mt-auto w-full text-center px-5 py-3.5 rounded-xl text-[11px] font-bold uppercase flex items-center justify-center gap-2" style={{ letterSpacing: '0.2em' }}>
                    <Icon name="check" className="w-4! h-4!" /> Mark as Complete
                  </Link>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="glass hairline rounded-3xl">
            <EmptyState icon="sparkles" title="All rooms are clean. Great job! 🎉">Every room on your list is ready for the next guest.</EmptyState>
          </div>
        )}
      </div>
    </Layout>
  )
}
