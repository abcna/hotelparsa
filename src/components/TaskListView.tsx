import { useMemo, useState } from 'react'
import type { Activity, BoardState, Column } from '../types'
import {
  KIND_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  calcProgress,
} from '../utils/helpers'
import { AvatarGroup } from './Avatar'

type FilterMode = 'all' | 'done' | 'open'

interface TaskListViewProps {
  board: BoardState
  search: string
  onToggleDone: (activityId: string) => void
  onToggleSubtask: (activityId: string, subtaskId: string) => void
}

function columnOf(columns: Column[], id: string): Column | undefined {
  return columns.find((c) => c.id === id)
}

function progressTone(percent: number): string {
  if (percent >= 80) return '#15803d'
  if (percent >= 50) return '#0f766e'
  if (percent >= 20) return '#d97706'
  return '#94a3b8'
}

export function TaskListView({
  board,
  search,
  onToggleDone,
  onToggleSubtask,
}: TaskListViewProps) {
  const [filter, setFilter] = useState<FilterMode>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const sorted = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = [...board.activities]

    if (q) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.roomNumber?.includes(q) ||
          a.guestName?.toLowerCase().includes(q) ||
          a.subtasks.some((s) => s.title.toLowerCase().includes(q)),
      )
    }

    if (filter === 'done') list = list.filter((a) => a.status === 'done')
    if (filter === 'open') list = list.filter((a) => a.status !== 'done')

    return list.sort((a, b) => (a.dueTime ?? '').localeCompare(b.dueTime ?? ''))
  }, [board.activities, search, filter])

  const doneCount = board.activities.filter((a) => a.status === 'done').length

  return (
    <div className="list-view">
      <div className="list-info-bar">
        <span>{board.hotelName}</span>
        <span className="dot">·</span>
        <span>
          {doneCount} از {board.activities.length} کار انجام‌شده
        </span>
      </div>

      <div className="list-toolbar">
        <div className="list-filters">
          {(
            [
              ['all', 'همه'],
              ['done', 'انجام‌شده'],
              ['open', 'باز'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`list-filter-btn ${filter === id ? 'active' : ''}`}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="list-count">{sorted.length} مورد</span>
      </div>

      <div className="list-panel">
        {sorted.length === 0 ? (
          <div className="list-empty">کاری با این فیلتر پیدا نشد.</div>
        ) : (
          <ul className="task-list">
            {sorted.map((activity) => (
              <TaskListRow
                key={activity.id}
                activity={activity}
                column={columnOf(board.columns, activity.columnId)}
                users={board.users}
                expanded={expandedId === activity.id}
                onToggleExpand={() =>
                  setExpandedId((id) =>
                    id === activity.id ? null : activity.id,
                  )
                }
                onToggleDone={onToggleDone}
                onToggleSubtask={onToggleSubtask}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

interface RowProps {
  activity: Activity
  column?: Column
  users: BoardState['users']
  expanded: boolean
  onToggleExpand: () => void
  onToggleDone: (activityId: string) => void
  onToggleSubtask: (activityId: string, subtaskId: string) => void
}

function TaskListRow({
  activity,
  column,
  users,
  expanded,
  onToggleExpand,
  onToggleDone,
  onToggleSubtask,
}: RowProps) {
  const progress = calcProgress(activity.subtasks)
  const isDone = activity.status === 'done'
  const assignees = users.filter((u) => activity.assigneeIds.includes(u.id))
  const tone = progressTone(isDone ? 100 : progress)
  const percent = isDone && activity.subtasks.length === 0 ? 100 : progress

  return (
    <li className={`task-list-row ${isDone ? 'is-done' : ''}`}>
      <div className="task-list-main">
        <label className="task-list-check">
          <input
            type="checkbox"
            checked={isDone}
            onChange={() => onToggleDone(activity.id)}
            aria-label="انجام شده"
          />
        </label>

        <button
          type="button"
          className="task-list-body"
          onClick={onToggleExpand}
        >
          <div className="task-list-title-line">
            {activity.roomNumber && (
              <span className="room-badge">اتاق {activity.roomNumber}</span>
            )}
            <span className={`task-list-title ${isDone ? 'struck' : ''}`}>
              {activity.title}
            </span>
            <span
              className="progress-pill"
              style={{
                background: `linear-gradient(to left, ${tone} ${percent}%, #e2e8f0 ${percent}%)`,
                color: percent >= 45 ? '#fff' : '#334155',
              }}
            >
              {percent}٪
            </span>
            {assignees.length > 0 && <AvatarGroup users={assignees} max={2} />}
          </div>

          <div className="task-list-meta">
            {column && (
              <span
                className="list-col-chip"
                style={{ background: column.color }}
              >
                {column.title}
              </span>
            )}
            <span className="list-status">{KIND_LABELS[activity.kind]}</span>
            <span className="list-status">{PRIORITY_LABELS[activity.priority]}</span>
            <span className="list-status">{STATUS_LABELS[activity.status]}</span>
            {activity.dueTime && (
              <span className="list-date">تحویل {activity.dueTime}</span>
            )}
            {activity.guestName && (
              <span className="list-sub-count">{activity.guestName}</span>
            )}
          </div>
        </button>
      </div>

      {expanded && activity.subtasks.length > 0 && (
        <ul className="task-list-subtasks">
          {activity.subtasks.map((s) => (
            <li key={s.id}>
              <label className={s.completed ? 'completed' : ''}>
                <input
                  type="checkbox"
                  checked={s.completed}
                  onChange={() => onToggleSubtask(activity.id, s.id)}
                />
                <span>{s.title}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
