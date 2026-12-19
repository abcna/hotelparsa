import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useMemo, useState } from 'react'
import type { Activity, BoardState, Shift, WorkKind, WorkOrderDraft } from '../types'
import { activitiesInColumn, calcProgress, SHIFT_LABELS } from '../utils/helpers'
import { Column } from './Column'

interface BoardProps {
  board: BoardState
  search: string
  onAddActivity: (columnId: string, draft: WorkOrderDraft) => void
  onMoveActivity: (id: string, columnId: string) => void
  onToggleSubtask: (activityId: string, subtaskId: string) => void
  onAddSubtask: (activityId: string, title: string) => void
  onToggleDone: (activityId: string) => void
  onDelete: (activityId: string) => void
  onUpdateActivity: (id: string, patch: Partial<Activity>) => void
}

export function Board({
  board,
  search,
  onAddActivity,
  onMoveActivity,
  onToggleSubtask,
  onAddSubtask,
  onToggleDone,
  onDelete,
  onUpdateActivity,
}: BoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [shift, setShift] = useState<Shift | 'all'>('all')
  const [floor, setFloor] = useState<number | 'all'>('all')
  const [kind, setKind] = useState<WorkKind | 'all'>('all')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return board.activities.filter((a) => {
      if (shift !== 'all' && a.shift !== shift) return false
      if (floor !== 'all' && a.floor !== floor) return false
      if (kind !== 'all' && a.kind !== kind) return false
      if (!q) return true
      return (
        a.title.toLowerCase().includes(q) ||
        a.roomNumber?.includes(q) ||
        a.guestName?.toLowerCase().includes(q) ||
        a.subtasks.some((s) => s.title.toLowerCase().includes(q))
      )
    })
  }, [board.activities, search, shift, floor, kind])

  const columns = useMemo(
    () => [...board.columns].sort((a, b) => a.order - b.order),
    [board.columns],
  )

  const activeActivity = activeId
    ? board.activities.find((a) => a.id === activeId)
    : null

  const findColumnOf = (id: string): string | undefined => {
    const asActivity = board.activities.find((a) => a.id === id)
    if (asActivity) return asActivity.columnId
    if (board.columns.some((c) => c.id === id)) return id
    return undefined
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    if (!over) return

    const activityId = String(active.id)
    const overId = String(over.id)
    const fromCol = findColumnOf(activityId)
    const toCol = findColumnOf(overId)

    if (fromCol && toCol && fromCol !== toCol) {
      onMoveActivity(activityId, toCol)
    }
  }

  return (
    <div className="board-view">
      <div className="filter-bar">
        <label>
          شیفت
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value as Shift | 'all')}
          >
            <option value="all">همه شیفت‌ها</option>
            {(Object.keys(SHIFT_LABELS) as Shift[]).map((s) => (
              <option key={s} value={s}>
                {SHIFT_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label>
          طبقه
          <select
            value={floor}
            onChange={(e) =>
              setFloor(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
          >
            <option value="all">همه طبقات</option>
            <option value="1">طبقه ۱</option>
            <option value="2">طبقه ۲</option>
            <option value="3">طبقه ۳</option>
          </select>
        </label>
        <label>
          نوع کار
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as WorkKind | 'all')}
          >
            <option value="all">همه انواع</option>
            <option value="checkout_clean">نظافت خروج</option>
            <option value="stayover">نظافت اقامت</option>
            <option value="turndown">تورنداونه</option>
            <option value="maintenance">تعمیرات</option>
            <option value="guest_request">درخواست مهمان</option>
            <option value="vip_setup">آماده‌سازی VIP</option>
            <option value="inspection">بازرسی</option>
            <option value="lost_found">اشیای گمشده</option>
          </select>
        </label>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="board-scroll">
          <div className="board">
            {columns.map((column) => (
              <Column
                key={column.id}
                column={column}
                activities={activitiesInColumn(filtered, column.id)}
                users={board.users}
                rooms={board.rooms}
                today={board.today}
                onAddActivity={onAddActivity}
                onToggleSubtask={onToggleSubtask}
                onAddSubtask={onAddSubtask}
                onToggleDone={onToggleDone}
                onDelete={onDelete}
                onUpdateStatus={(id, status) =>
                  onUpdateActivity(id, { status })
                }
              />
            ))}
          </div>
        </div>

        <DragOverlay>
          {activeActivity ? (
            <div className="task-card drag-overlay">
              <h3 className="task-title">{activeActivity.title}</h3>
              <p className="drag-hint">
                پیشرفت: {calcProgress(activeActivity.subtasks)}٪
              </p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
