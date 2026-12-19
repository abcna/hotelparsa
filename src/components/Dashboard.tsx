import { useState } from 'react'
import type { BoardState, GuestDraft } from '../types'
import {
  KIND_LABELS,
  PRIORITY_LABELS,
  ROOM_STATUS_LABELS,
} from '../utils/helpers'
import { DashboardCharts } from './DashboardCharts'
import { GuestManager } from './GuestManager'

interface DashboardProps {
  board: BoardState
  onShiftNote: (note: string) => void
  onAddGuest: (draft: GuestDraft) => void
  onUpdateGuest: (id: string, draft: GuestDraft) => void
  onCheckoutGuest: (id: string) => void
  onDeleteGuest: (id: string) => void
}

export function Dashboard({
  board,
  onShiftNote,
  onAddGuest,
  onUpdateGuest,
  onCheckoutGuest,
  onDeleteGuest,
}: DashboardProps) {
  const [note, setNote] = useState(board.shiftNote)
  const arrivals = board.guests.filter(
    (g) => g.status === 'active' && g.checkIn === board.today,
  )
  const departures = board.guests.filter(
    (g) => g.status === 'active' && g.checkOut === board.today,
  )
  const dirty = board.rooms.filter((r) => r.status === 'vacant_dirty')
  const ooo = board.rooms.filter((r) => r.status === 'out_of_order')
  const vipOpen = board.activities.filter(
    (a) => a.priority === 'vip' && a.status !== 'done',
  )
  const urgent = board.activities.filter(
    (a) => a.priority === 'urgent' && a.status !== 'done',
  )

  return (
    <div className="dash-view">
      <DashboardCharts board={board} />

      <GuestManager
        board={board}
        onAddGuest={onAddGuest}
        onUpdateGuest={onUpdateGuest}
        onCheckoutGuest={onCheckoutGuest}
        onDeleteGuest={onDeleteGuest}
      />

      <div className="dash-grid">
        <section className="dash-card">
          <h3>ورودهای امروز</h3>
          {arrivals.length === 0 && <p className="muted">ورودی ثبت نشده.</p>}
          {arrivals.map((g) => (
            <div key={g.id} className="dash-row">
              <strong>{g.roomNumber ? `اتاق ${g.roomNumber}` : 'بدون اتاق'}</strong>
              <span>{g.name}</span>
              <em>رزرو</em>
            </div>
          ))}
        </section>

        <section className="dash-card">
          <h3>خروج‌های امروز</h3>
          {departures.map((g) => (
            <div key={g.id} className="dash-row">
              <strong>{g.roomNumber ? `اتاق ${g.roomNumber}` : '—'}</strong>
              <span>{g.name}</span>
              <em>تسویه نشده</em>
            </div>
          ))}
        </section>

        <section className="dash-card">
          <h3>اتاق‌های کثیف</h3>
          {dirty.map((r) => (
            <div key={r.id} className="dash-row">
              <strong>اتاق {r.number}</strong>
              <span>طبقه {r.floor}</span>
              <em>{r.vip ? 'VIP' : ROOM_STATUS_LABELS[r.status]}</em>
            </div>
          ))}
        </section>

        <section className="dash-card alert">
          <h3>خارج از سرویس و فوری</h3>
          {ooo.map((r) => (
            <div key={r.id} className="dash-row">
              <strong>اتاق {r.number}</strong>
              <span>{r.oooReason}</span>
            </div>
          ))}
          {[...vipOpen, ...urgent].map((a) => (
            <div key={a.id} className="dash-row">
              <strong>{a.roomNumber ? `اتاق ${a.roomNumber}` : 'عمومی'}</strong>
              <span>{a.title}</span>
              <em>
                {PRIORITY_LABELS[a.priority]} · {KIND_LABELS[a.kind]}
              </em>
            </div>
          ))}
        </section>
      </div>

      <section className="dash-card handover">
        <h3>یادداشت تحویل شیفت</h3>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
        />
        <button
          type="button"
          className="btn primary"
          onClick={() => onShiftNote(note)}
        >
          ذخیره برای شیفت بعد
        </button>
      </section>
    </div>
  )
}
