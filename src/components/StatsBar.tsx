import type { BoardState } from '../types'

interface StatsBarProps {
  board: BoardState
}

export function StatsBar({ board }: StatsBarProps) {
  const occupied = board.rooms.filter((r) => r.status === 'occupied').length
  const dirty = board.rooms.filter((r) => r.status === 'vacant_dirty').length
  const ready = board.rooms.filter(
    (r) => r.status === 'inspected' || r.status === 'vacant_clean',
  ).length
  const ooo = board.rooms.filter((r) => r.status === 'out_of_order').length
  const arrivals = board.rooms.filter((r) => r.checkIn === board.today).length
  const departures = board.rooms.filter((r) => r.checkOut === board.today).length
  const open = board.activities.filter((a) => a.status !== 'done').length
  const occupancy = Math.round((occupied / board.rooms.length) * 100)

  const items = [
    { label: 'رزرو', value: `${occupancy}٪`, hint: `${occupied} اتاق` },
    { label: 'ورود امروز', value: String(arrivals), hint: 'پذیرش' },
    { label: 'خروج امروز', value: String(departures), hint: 'تخلیه' },
    { label: 'کثیف / در انتظار', value: String(dirty), hint: 'خانه‌داری' },
    { label: 'آماده فروش', value: String(ready), hint: 'قابل واگذاری' },
    { label: 'خارج از سرویس', value: String(ooo), hint: 'تعمیرات' },
    { label: 'کار باز', value: String(open), hint: 'شیفت جاری' },
  ]

  return (
    <div className="stats-bar">
      {items.map((item) => (
        <div key={item.label} className="stat-card">
          <span className="stat-label">{item.label}</span>
          <strong className="stat-value">{item.value}</strong>
          <span className="stat-hint">{item.hint}</span>
        </div>
      ))}
    </div>
  )
}
