import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type {
  Priority,
  Room,
  Shift,
  TaskStatus,
  User,
  WorkKind,
  WorkOrderDraft,
} from '../types'
import { KIND_LABELS, PRIORITY_LABELS, SHIFT_LABELS } from '../utils/helpers'

interface AddActivityModalProps {
  columnTitle: string
  users: User[]
  rooms: Room[]
  today: string
  onClose: () => void
  onSubmit: (data: WorkOrderDraft) => void
  presetRoom?: string
}

const KINDS = Object.keys(KIND_LABELS) as WorkKind[]

export function AddActivityModal({
  columnTitle,
  users,
  rooms,
  today,
  onClose,
  onSubmit,
  presetRoom,
}: AddActivityModalProps) {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState(today)
  const [dueTime, setDueTime] = useState('14:00')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [assigneeIds, setAssigneeIds] = useState<string[]>([])
  const [roomNumber, setRoomNumber] = useState(presetRoom ?? '')
  const [guestName, setGuestName] = useState('')
  const [kind, setKind] = useState<WorkKind>('guest_request')
  const [priority, setPriority] = useState<Priority>('normal')
  const [shift, setShift] = useState<Shift>('morning')
  const [description, setDescription] = useState('')

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.number === roomNumber),
    [rooms, roomNumber],
  )

  const toggleAssignee = (id: string) => {
    setAssigneeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const handleRoomChange = (value: string) => {
    setRoomNumber(value)
    const room = rooms.find((r) => r.number === value)
    if (room?.guestName && !guestName) setGuestName(room.guestName)
    if (room?.vip) setPriority('vip')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onSubmit({
      title: title.trim(),
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      assigneeIds,
      status,
      roomNumber: roomNumber || undefined,
      guestName: guestName || selectedRoom?.guestName,
      kind,
      priority,
      shift,
      description: description.trim() || undefined,
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal modal-wide"
        role="dialog"
        aria-labelledby="add-activity-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <h2 id="add-activity-title">کار جدید — {columnTitle}</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            ×
          </button>
        </header>

        <form className="modal-body" onSubmit={handleSubmit}>
          <label>
            عنوان کار
            <input
              autoFocus
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: نظافت خروج اتاق ۲۰۴"
            />
          </label>

          <div className="form-grid">
            <label>
              اتاق
              <select
                value={roomNumber}
                onChange={(e) => handleRoomChange(e.target.value)}
              >
                <option value="">بدون اتاق / فضای عمومی</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.number}>
                    {r.number} · طبقه {r.floor}
                  </option>
                ))}
              </select>
            </label>
            <label>
              مهمان
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="نام مهمان"
              />
            </label>
            <label>
              نوع کار
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as WorkKind)}
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {KIND_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              اولویت
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                {(Object.keys(PRIORITY_LABELS) as Priority[]).map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              شیفت
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value as Shift)}
              >
                {(Object.keys(SHIFT_LABELS) as Shift[]).map((s) => (
                  <option key={s} value={s}>
                    {SHIFT_LABELS[s]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              وضعیت
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
              >
                <option value="todo">در صف</option>
                <option value="in_progress">در حال انجام</option>
                <option value="done">انجام شده</option>
                <option value="blocked">منتظر</option>
              </select>
            </label>
            <label>
              تاریخ
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </label>
            <label>
              ساعت تحویل
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </label>
          </div>

          <label>
            توضیح
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="نکته برای شیفت بعد یا پذیرش"
            />
          </label>

          <fieldset>
            <legend>مسئولین</legend>
            <div className="assignee-picker">
              {users.map((u) => (
                <label key={u.id} className="assignee-chip">
                  <input
                    type="checkbox"
                    checked={assigneeIds.includes(u.id)}
                    onChange={() => toggleAssignee(u.id)}
                  />
                  <span
                    className="avatar"
                    style={{
                      background: u.color,
                      width: 24,
                      height: 24,
                      fontSize: 11,
                    }}
                  >
                    {u.avatar}
                  </span>
                  <span>
                    {u.name}
                    <small> · {u.role}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="modal-actions">
            <button type="button" className="btn ghost" onClick={onClose}>
              انصراف
            </button>
            <button type="submit" className="btn primary">
              ثبت کار
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
