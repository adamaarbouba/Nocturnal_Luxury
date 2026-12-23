import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../../../components/Layout'
import Breadcrumbs from '../../../components/Breadcrumbs'
import Alert from '../../../components/Alert'
import Icon from '../../../components/Icon'
import api from '../../../lib/api'
import { money, ucfirst } from '../format'
import { PageHeader, PageSkeleton, Panel, Pill, btnGhost, btnPrimary, td, th } from '../ui'

const emptyForm = { room_number: '', type: '', capacity: '', price: '' }

// Ports resources/views/owner/hotels/manage.blade.php
export default function HotelManage() {
  const { id } = useParams()
  const [hotel, setHotel] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRoomId, setEditingRoomId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [flash, setFlash] = useState(null)
  const [error, setError] = useState(null)

  const load = () => api.get(`/owner/hotels/${id}/manage`).then((res) => setHotel(res.data.hotel)).catch(() => {})

  useEffect(() => { load() }, [id])

  const openAdd = () => {
    setForm(emptyForm)
    setEditingRoomId(null)
    setModalOpen(true)
  }

  const openEdit = (room) => {
    setForm({ room_number: room.room_number, type: room.room_type, capacity: room.capacity, price: room.price_per_night })
    setEditingRoomId(room.id)
    setModalOpen(true)
  }

  const submitRoom = async (e) => {
    e.preventDefault()
    try {
      const res = editingRoomId
        ? await api.post(`/owner/hotels/${id}/rooms/${editingRoomId}/update`, form)
        : await api.post(`/owner/hotels/${id}/add-room`, form)
      if (res.data.success) {
        setFlash(res.data.message)
        setModalOpen(false)
        load()
      } else {
        setError(res.data.message || 'Something went wrong')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error processing request')
    }
  }

  const disableRoom = async (room) => {
    if (!confirm(`Are you sure you want to disable room ${room.room_number}? The room will be marked as disabled and cannot be used for bookings.`)) return
    try {
      const res = await api.delete(`/owner/hotels/${id}/rooms/${room.id}`)
      if (res.data.success) {
        setFlash(res.data.message)
        load()
      } else {
        setError(res.data.message || 'Something went wrong')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error disabling room')
    }
  }

  if (!hotel) return <Layout><PageSkeleton rows={2} /></Layout>

  const statusTone = (s) => (s === 'Occupied' ? 'rose' : s === 'Disabled' ? 'red' : s === 'Maintenance' ? 'amber' : s === 'Cleaning' ? 'blue' : s === 'Available' ? 'green' : 'mist')
  const dead = 'cursor-not-allowed text-[#CFCBCA]/30 font-semibold'
  const lbl = 'block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CFCBCA]/80 mb-2'

  return (
    <Layout>
      <Breadcrumbs links={[{ label: 'Owner Dashboard', url: '/owner/dashboard' }, { label: 'Manage Hotel', url: '#' }]} />

      <PageHeader
        eyebrow="Room Management"
        title={`${hotel.name} - Management`}
        actions={<Link to="/owner/hotels" className={btnGhost}>Back to Hotels</Link>}
      />

      {flash && <Alert variant="success" className="mb-6">{flash}</Alert>}
      {error && <Alert variant="error" className="mb-6" dismissible={false}>{error}</Alert>}

      <Panel
        eyebrow="Inventory" title="Room Management" flush i={1}
        action={<button onClick={openAdd} className={btnPrimary}><Icon name="plus" size="sm" />Add New Room</button>}
      >
        {hotel.rooms?.length > 0 ? (
          <div className="scroll-x">
            <table className="w-full min-w-[40rem] text-left">
              <thead className="border-y border-[#EAD3CD]/10 bg-[#1A1515]/40">
                <tr>
                  {['Room Number', 'Type', 'Capacity', 'Price', 'Status', 'Action'].map((h) => <th key={h} className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAD3CD]/10">
                {hotel.rooms.map((room) => (
                  <tr key={room.id} className="transition-colors hover:bg-[#A0717F]/10">
                    <td className={`${td} font-serif text-xl font-semibold text-[#EAD3CD]`}>{room.room_number}</td>
                    <td className={td}>{ucfirst(room.room_type)}</td>
                    <td className={td}>{room.capacity} guests</td>
                    <td className={`${td} font-semibold text-[#EAD3CD]`}>${money(room.price_per_night)}</td>
                    <td className={td}>{room.status ? <Pill tone={statusTone(room.status)}>{room.status}</Pill> : null}</td>
                    <td className={td}>
                      <div className="flex gap-4 text-sm">
                        {room.status === 'Occupied' ? (
                          <>
                            <button disabled className={dead} title="Cannot edit occupied room">Edit</button>
                            <button disabled className={dead} title="Cannot disable occupied room">Disable</button>
                          </>
                        ) : room.status === 'Disabled' ? (
                          <>
                            <button disabled className={dead} title="Room is disabled">Edit</button>
                            <button disabled className={dead} title="Room is already disabled">Disable</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => openEdit(room)} className="link-underline font-semibold text-[#e3b9c4] transition hover:text-[#EAD3CD]">Edit</button>
                            <button onClick={() => disableRoom(room)} className="font-semibold text-[#CFCBCA] transition hover:text-rose-300">Disable</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 pb-8">
            <div className="rounded-2xl border border-dashed border-[#b58290]/30 px-6 py-12 text-center">
              <p className="font-serif text-3xl text-[#EAD3CD] mb-2">No rooms added yet</p>
              <p className="text-sm text-[#CFCBCA]/70 mb-6">Your rooms will appear here once added.</p>
              <button onClick={openAdd} className={btnPrimary}>Add First Room</button>
            </div>
          </div>
        )}
      </Panel>

      {/* Add/Edit Room Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#1A1515]/80 p-4 backdrop-blur-sm animate-fade-in"
          onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false) }}
        >
          <div className="glass-strong hairline animate-scale-in my-auto w-full max-w-md rounded-[1.5rem] p-6 sm:p-8">
            <p className="eyebrow mb-2">Room</p>
            <h3 className="display-md mb-6">{editingRoomId ? 'Edit Room' : 'Add New Room'}</h3>

            <form onSubmit={submitRoom}>
              <div className="mb-5">
                <label className={lbl}>Room Number</label>
                <input
                  type="text" required value={form.room_number}
                  onChange={(e) => setForm({ ...form, room_number: e.target.value })}
                  className="field" placeholder="e.g., 101, 102"
                />
              </div>

              <div className="mb-5">
                <label className={lbl}>Room Type</label>
                <select required value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="field">
                  <option value="">Select Type</option>
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="suite">Suite</option>
                </select>
              </div>

              <div className="mb-5">
                <label className={lbl}>Capacity (Guests)</label>
                <input
                  type="number" required min="1" value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  className="field" placeholder="e.g., 2"
                />
              </div>

              <div className="mb-8">
                <label className={lbl}>Price per Night</label>
                <input
                  type="number" required min="0" step="0.01" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="field" placeholder="e.g., 99.99"
                />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className={`${btnGhost} flex-1`}>Cancel</button>
                <button type="submit" className={`${btnPrimary} flex-1`}>Save Room</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
