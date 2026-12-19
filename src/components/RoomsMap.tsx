import { useMemo, useState } from 'react'
import type { BoardState, Room, RoomStatus } from '../types'
import {
  ROOM_STATUS_COLORS,
  ROOM_STATUS_LABELS,
  ROOM_TYPE_LABELS,
  activeGuestForRoom,
  formatPersianDate,
} from '../utils/helpers'

interface RoomsMapProps {
  board: BoardState
  search: string
  onSetRoomStatus: (roomId: string, status: RoomStatus, oooReason?: string) => void
}

export function RoomsMap({ board, search, onSetRoomStatus }: RoomsMapProps) {
  const [floor, setFloor] = useState<number | 'all'>('all')
  const [status, setStatus] = useState<RoomStatus | 'all'>('all')
  const [selected, setSelected] = useState<Room | null>(null)

  const rooms = useMemo(() => {
    const q = search.trim()
    return board.rooms.filter((r) => {
      if (floor !== 'all' && r.floor !== floor) return false
      if (status !== 'all' && r.status !== status) return false
      if (!q) return true
      const guest = activeGuestForRoom(board.guests, r.number)
      return (
        r.number.includes(q) ||
        r.guestName?.includes(q) ||
        guest?.name.includes(q)
      )
    })
  }, [board.rooms, board.guests, floor, status, search])

  const liveSelected = selected
    ? (board.rooms.find((r) => r.id === selected.id) ?? selected)
    : null
  const selectedGuest = liveSelected
    ? activeGuestForRoom(board.guests, liveSelected.number)
    : undefined

  const floors = [1, 2, 3]

  return (
    <div className="rooms-view">
      <div className="filter-bar">
        <label>
          طبقه
          <select
            value={floor}
            onChange={(e) =>
              setFloor(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
          >
            <option value="all">همه طبقات</option>
            {floors.map((f) => (
              <option key={f} value={f}>
                طبقه {f}
              </option>
            ))}
          </select>
        </label>
        <label>
          وضعیت اتاق
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as RoomStatus | 'all')}
          >
            <option value="all">همه وضعیت‌ها</option>
            {(Object.keys(ROOM_STATUS_LABELS) as RoomStatus[]).map((s) => (
              <option key={s} value={s}>
                {ROOM_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <div className="legend">
          {(Object.keys(ROOM_STATUS_LABELS) as RoomStatus[]).map((s) => (
            <span key={s} className="legend-item">
              <i style={{ background: ROOM_STATUS_COLORS[s] }} />
              {ROOM_STATUS_LABELS[s]}
            </span>
          ))}
        </div>
      </div>

      <div className="rooms-layout">
        <div className="rooms-floors">
          {floors
            .filter((f) => floor === 'all' || floor === f)
            .map((f) => (
              <section key={f} className="floor-block">
                <h3>طبقه {f}</h3>
                <div className="room-grid">
                  {rooms
                    .filter((r) => r.floor === f)
                    .map((room) => {
                      const guest = activeGuestForRoom(board.guests, room.number)
                      return (
                      <button
                        key={room.id}
                        type="button"
                        className={`room-tile status-${room.status} ${selected?.id === room.id ? 'selected' : ''}`}
                        onClick={() => setSelected(room)}
                      >
                        <span className="room-number">{room.number}</span>
                        <span className="room-type">
                          {ROOM_TYPE_LABELS[room.type]}
                          {room.vip ? ' · VIP' : ''}
                        </span>
                        <span className="room-status">
                          {ROOM_STATUS_LABELS[room.status]}
                        </span>
                        {(guest?.name || room.guestName) && (
                          <span className="room-guest">
                            {guest?.name ?? room.guestName}
                          </span>
                        )}
                      </button>
                      )
                    })}
                </div>
              </section>
            ))}
        </div>

        <aside className="room-detail">
          {liveSelected ? (
            <>
              <h3>اتاق {liveSelected.number}</h3>
              <p>
                {ROOM_TYPE_LABELS[liveSelected.type]} · طبقه {liveSelected.floor}
                {liveSelected.vip ? ' · VIP' : ''}
              </p>
              <p className="detail-status" style={{ color: ROOM_STATUS_COLORS[liveSelected.status] }}>
                {ROOM_STATUS_LABELS[liveSelected.status]}
              </p>
              {selectedGuest ? (
                <>
                  <p>مهمان: {selectedGuest.name}</p>
                  {selectedGuest.phone && <p>تلفن: {selectedGuest.phone}</p>}
                  <p>ورود: {formatPersianDate(selectedGuest.checkIn)}</p>
                  <p>خروج: {formatPersianDate(selectedGuest.checkOut)}</p>
                </>
              ) : liveSelected.guestName ? (
                <p>مهمان: {liveSelected.guestName}</p>
              ) : (
                <p className="muted">مهمان مقیم ندارد.</p>
              )}
              {liveSelected.oooReason && <p>علت OOO: {liveSelected.oooReason}</p>}

              <label className="detail-label">
                تغییر وضعیت
                <select
                  value={liveSelected.status}
                  onChange={(e) => {
                    const next = e.target.value as RoomStatus
                    onSetRoomStatus(liveSelected.id, next, liveSelected.oooReason)
                    setSelected({ ...liveSelected, status: next })
                  }}
                >
                  {(Object.keys(ROOM_STATUS_LABELS) as RoomStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {ROOM_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </label>

              <div className="detail-tickets">
                <h4>کارهای مرتبط</h4>
                {board.activities
                  .filter((a) => a.roomNumber === liveSelected.number)
                  .map((a) => (
                    <div key={a.id} className="mini-ticket">
                      {a.title}
                    </div>
                  ))}
                {board.activities.every((a) => a.roomNumber !== liveSelected.number) && (
                  <p className="muted">کار بازی برای این اتاق ثبت نشده.</p>
                )}
              </div>
            </>
          ) : (
            <p className="muted">یک اتاق را انتخاب کنید تا وضعیت و کارهایش دیده شود.</p>
          )}
        </aside>
      </div>
    </div>
  )
}
