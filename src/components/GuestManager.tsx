import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { BoardState, Guest, GuestDraft } from '../types'
import { formatPersianDate } from '../utils/helpers'

interface GuestManagerProps {
  board: BoardState
  onAddGuest: (draft: GuestDraft) => void
  onUpdateGuest: (id: string, draft: GuestDraft) => void
  onCheckoutGuest: (id: string) => void
  onDeleteGuest: (id: string) => void
}

const emptyDraft = (today: string): GuestDraft => ({
  name: '',
  phone: '',
  roomNumber: '',
  checkIn: today,
  checkOut: '',
  vip: false,
  notes: '',
})

export function GuestManager({
  board,
  onAddGuest,
  onUpdateGuest,
  onCheckoutGuest,
  onDeleteGuest,
}: GuestManagerProps) {
  const [draft, setDraft] = useState<GuestDraft>(emptyDraft(board.today))
  const [editingId, setEditingId] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const availableRooms = useMemo(() => {
    return board.rooms.filter((room) => {
      if (room.status === 'out_of_order') return false
      if (editingId) {
        const current = board.guests.find((g) => g.id === editingId)
        if (current?.roomNumber === room.number) return true
      }
      return room.status === 'inspected' || room.status === 'vacant_clean'
    })
  }, [board.rooms, board.guests, editingId])

  const visibleGuests = useMemo(() => {
    const q = query.trim()
    return board.guests
      .filter((g) => g.status === 'active')
      .filter((g) => {
        if (!q) return true
        return (
          g.name.includes(q) ||
          g.phone?.includes(q) ||
          g.roomNumber?.includes(q)
        )
      })
      .sort((a, b) => (a.roomNumber ?? '').localeCompare(b.roomNumber ?? ''))
  }, [board.guests, query])

  const startEdit = (guest: Guest) => {
    setEditingId(guest.id)
    setDraft({
      name: guest.name,
      phone: guest.phone ?? '',
      roomNumber: guest.roomNumber ?? '',
      checkIn: guest.checkIn ?? board.today,
      checkOut: guest.checkOut ?? '',
      vip: guest.vip,
      notes: guest.notes ?? '',
    })
  }

  const resetForm = () => {
    setEditingId(null)
    setDraft(emptyDraft(board.today))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.name.trim()) return
    if (editingId) onUpdateGuest(editingId, draft)
    else onAddGuest(draft)
    resetForm()
  }

  return (
    <section className="dash-card guest-manager">
      <div className="guest-manager-head">
        <h3>{editingId ? 'ویرایش مهمان' : 'ثبت و مدیریت مهمان'}</h3>
        <input
          className="guest-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجو نام، تلفن یا اتاق"
        />
      </div>

      <form className="guest-form" onSubmit={handleSubmit}>
        <label>
          نام مهمان
          <input
            required
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            placeholder="مثلاً خانم احمدی"
          />
        </label>
        <label>
          تلفن
          <input
            value={draft.phone}
            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            placeholder="09xxxxxxxxx"
          />
        </label>
        <label>
          اتاق
          <select
            value={draft.roomNumber}
            onChange={(e) => setDraft({ ...draft, roomNumber: e.target.value })}
          >
            <option value="">بدون اتاق / رزرو موقت</option>
            {availableRooms.map((room) => (
              <option key={room.id} value={room.number}>
                {room.number} · طبقه {room.floor}
              </option>
            ))}
          </select>
        </label>
        <label>
          ورود
          <input
            type="date"
            value={draft.checkIn}
            onChange={(e) => setDraft({ ...draft, checkIn: e.target.value })}
          />
        </label>
        <label>
          خروج
          <input
            type="date"
            value={draft.checkOut}
            onChange={(e) => setDraft({ ...draft, checkOut: e.target.value })}
          />
        </label>
        <label className="guest-vip">
          <input
            type="checkbox"
            checked={Boolean(draft.vip)}
            onChange={(e) => setDraft({ ...draft, vip: e.target.checked })}
          />
          مهمان VIP
        </label>
        <label className="guest-notes">
          یادداشت
          <input
            value={draft.notes}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
            placeholder="درخواست خاص یا توضیح پذیرش"
          />
        </label>
        <div className="guest-form-actions">
          {editingId && (
            <button type="button" className="btn ghost" onClick={resetForm}>
              انصراف
            </button>
          )}
          <button type="submit" className="btn primary">
            {editingId ? 'ذخیره تغییرات' : 'افزودن مهمان'}
          </button>
        </div>
      </form>

      <div className="guest-table-wrap">
        <table className="guest-table">
          <thead>
            <tr>
              <th>مهمان</th>
              <th>اتاق</th>
              <th>ورود</th>
              <th>خروج</th>
              <th>تلفن</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visibleGuests.map((guest) => (
              <tr key={guest.id}>
                <td>
                  {guest.name}
                  {guest.vip ? ' · VIP' : ''}
                </td>
                <td>{guest.roomNumber ? `اتاق ${guest.roomNumber}` : '—'}</td>
                <td>{formatPersianDate(guest.checkIn)}</td>
                <td>{formatPersianDate(guest.checkOut)}</td>
                <td>{guest.phone ?? '—'}</td>
                <td className="guest-actions">
                  <button
                    type="button"
                    className="linkish"
                    onClick={() => startEdit(guest)}
                  >
                    ویرایش
                  </button>
                  <button
                    type="button"
                    className="linkish"
                    onClick={() => onCheckoutGuest(guest.id)}
                  >
                    تسویه
                  </button>
                  <button
                    type="button"
                    className="linkish danger"
                    onClick={() => onDeleteGuest(guest.id)}
                  >
                    حذف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visibleGuests.length === 0 && (
          <p className="muted">مهمان مقیمی با این جستجو پیدا نشد.</p>
        )}
      </div>
    </section>
  )
}
