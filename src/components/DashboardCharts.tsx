import type { BoardState, RoomStatus } from '../types'
import {
  KIND_LABELS,
  ROOM_STATUS_COLORS,
  ROOM_STATUS_LABELS,
} from '../utils/helpers'

interface DashboardChartsProps {
  board: BoardState
}

function Donut({
  slices,
}: {
  slices: { label: string; value: number; color: string }[]
}) {
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1
  const radius = 54
  const circ = 2 * Math.PI * radius
  let offset = 0

  return (
    <div className="chart-donut-wrap">
      <svg viewBox="0 0 140 140" className="chart-donut" aria-hidden>
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#f0ebe3"
          strokeWidth="16"
        />
        {slices.map((slice) => {
          const len = (slice.value / total) * circ
          const dash = `${len} ${circ - len}`
          const el = (
            <circle
              key={slice.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={slice.color}
              strokeWidth="16"
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              transform="rotate(-90 70 70)"
            />
          )
          offset += len
          return el
        })}
        <text x="70" y="66" textAnchor="middle" className="donut-total">
          {total}
        </text>
        <text x="70" y="84" textAnchor="middle" className="donut-caption">
          اتاق
        </text>
      </svg>
      <ul className="chart-legend">
        {slices.map((slice) => (
          <li key={slice.label}>
            <i style={{ background: slice.color }} />
            <span>{slice.label}</span>
            <strong>{slice.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Bars({
  items,
}: {
  items: { label: string; value: number; color: string }[]
}) {
  const max = Math.max(...items.map((i) => i.value), 1)
  return (
    <div className="chart-bars">
      {items.map((item) => (
        <div key={item.label} className="chart-bar-row">
          <span>{item.label}</span>
          <div className="chart-bar-track">
            <div
              className="chart-bar-fill"
              style={{
                width: `${(item.value / max) * 100}%`,
                background: item.color,
              }}
            />
          </div>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  )
}

export function DashboardCharts({ board }: DashboardChartsProps) {
  const statusSlices = (Object.keys(ROOM_STATUS_LABELS) as RoomStatus[]).map(
    (status) => ({
      label: ROOM_STATUS_LABELS[status],
      value: board.rooms.filter((r) => r.status === status).length,
      color: ROOM_STATUS_COLORS[status],
    }),
  )

  const floorBars = [1, 2, 3].map((floor) => {
    const rooms = board.rooms.filter((r) => r.floor === floor)
    const reserved = rooms.filter((r) => r.status === 'occupied').length
    return {
      label: `طبقه ${floor} · رزرو ${reserved}/${rooms.length}`,
      value: Math.round((reserved / rooms.length) * 100),
      color: '#1d4ed8',
    }
  })

  const kindBars = (
    Object.keys(KIND_LABELS) as Array<keyof typeof KIND_LABELS>
  )
    .map((kind) => ({
      label: KIND_LABELS[kind],
      value: board.activities.filter(
        (a) => a.kind === kind && a.status !== 'done',
      ).length,
      color: '#a16207',
    }))
    .filter((item) => item.value > 0)

  const activeGuests = board.guests.filter((g) => g.status === 'active').length

  return (
    <div className="charts-grid">
      <section className="dash-card">
        <h3>وضعیت اتاق‌ها</h3>
        <Donut slices={statusSlices} />
      </section>
      <section className="dash-card">
        <h3>نرخ رزرو طبقات</h3>
        <Bars items={floorBars} />
        <p className="chart-footnote">مهمانان مقیم: {activeGuests}</p>
      </section>
      <section className="dash-card">
        <h3>کارهای باز بر اساس نوع</h3>
        {kindBars.length === 0 ? (
          <p className="muted">کار بازی نیست.</p>
        ) : (
          <Bars items={kindBars} />
        )}
      </section>
    </div>
  )
}
