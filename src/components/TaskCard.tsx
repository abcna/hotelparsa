import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Activity, User } from '../types'
import {
  KIND_COLORS,
  KIND_LABELS,
  PRIORITY_COLORS,
  PRIORITY_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
  calcProgress,
  isOverdue,
} from '../utils/helpers'
import { AvatarGroup } from './Avatar'
import { ProgressBar } from './ProgressBar'

interface TaskCardProps {
  activity: Activity
  users: User[]
  onToggleSubtask: (activityId: string, subtaskId: string) => void
  onAddSubtask: (activityId: string, title: string) => void
  onToggleDone: (activityId: string) => void
  onDelete: (activityId: string) => void
  onUpdateStatus: (activityId: string, status: Activity['status']) => void
}

export function TaskCard({
  activity,
  users,
  onToggleSubtask,
  onAddSubtask,
  onToggleDone,
  onDelete,
  onUpdateStatus,
}: TaskCardProps) {
  const [newSubtask, setNewSubtask] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: activity.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const assignees = users.filter((u) => activity.assigneeIds.includes(u.id))
  const progress = calcProgress(activity.subtasks)
  const overdue = isOverdue(activity.dueDate, activity.status)
  const isDone = activity.status === 'done'

  const handleAddSubtask = (e: FormEvent) => {
    e.preventDefault()
    if (!newSubtask.trim()) return
    onAddSubtask(activity.id, newSubtask)
    setNewSubtask('')
    setShowAdd(false)
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`task-card kind-${activity.kind} ${isDone ? 'task-done' : ''} ${isDragging ? 'dragging' : ''} ${activity.priority === 'vip' ? 'is-vip' : ''} ${activity.priority === 'urgent' ? 'is-urgent' : ''}`}
    >
      <div className="task-card-top">
        <div className="task-title-row" {...attributes} {...listeners}>
          <label className="task-check" onClick={(e) => e.stopPropagation()}>
            <input
              type="checkbox"
              checked={isDone}
              onChange={() => onToggleDone(activity.id)}
              aria-label="علامت انجام شده"
            />
          </label>
          <div>
            {activity.roomNumber && (
              <span className="room-badge">اتاق {activity.roomNumber}</span>
            )}
            <h3 className={`task-title ${isDone ? 'struck' : ''}`}>
              {activity.title}
            </h3>
            {activity.guestName && (
              <p className="guest-line">{activity.guestName}</p>
            )}
          </div>
        </div>
        {assignees.length > 0 && <AvatarGroup users={assignees} />}
      </div>

      {activity.description && (
        <p className="task-desc">{activity.description}</p>
      )}

      {activity.subtasks.length > 0 && (
        <ul className="subtask-list">
          {activity.subtasks.map((s) => (
            <li key={s.id} className={s.completed ? 'completed' : ''}>
              <label>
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

      <div className="task-meta">
        <span
          className="tag-badge"
          style={{ background: KIND_COLORS[activity.kind] }}
        >
          {KIND_LABELS[activity.kind]}
        </span>
        <span
          className="tag-badge"
          style={{ background: PRIORITY_COLORS[activity.priority] }}
        >
          {PRIORITY_LABELS[activity.priority]}
        </span>
        <span
          className="status-badge"
          style={{ background: STATUS_COLORS[activity.status] }}
        >
          {STATUS_LABELS[activity.status]}
        </span>
        {activity.dueTime && (
          <span className={`due-date ${overdue ? 'overdue' : ''}`}>
            تحویل {activity.dueTime}
          </span>
        )}
      </div>

      {(activity.subtasks.length > 0 || showAdd) && (
        <ProgressBar percent={progress} />
      )}

      <div className="task-footer">
        {showAdd ? (
          <form className="add-subtask-form" onSubmit={handleAddSubtask}>
            <input
              autoFocus
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              placeholder="آیتم چک‌لیست..."
            />
            <button type="submit">افزودن</button>
            <button type="button" onClick={() => setShowAdd(false)}>
              انصراف
            </button>
          </form>
        ) : (
          <>
            <button
              type="button"
              className="linkish"
              onClick={() => setShowAdd(true)}
            >
              + آیتم
            </button>
            <select
              className="status-select"
              value={activity.status}
              onChange={(e) =>
                onUpdateStatus(activity.id, e.target.value as Activity['status'])
              }
              aria-label="وضعیت"
            >
              <option value="todo">در صف</option>
              <option value="in_progress">در حال انجام</option>
              <option value="done">انجام شده</option>
              <option value="blocked">منتظر</option>
            </select>
            <button
              type="button"
              className="linkish danger"
              onClick={() => onDelete(activity.id)}
            >
              حذف
            </button>
          </>
        )}
      </div>
    </article>
  )
}
