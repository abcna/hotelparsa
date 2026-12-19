import { useDroppable } from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useState } from 'react'
import type {
  Activity,
  Column as ColumnType,
  Room,
  User,
  WorkOrderDraft,
} from '../types'
import { AddActivityModal } from './AddActivityModal'
import { TaskCard } from './TaskCard'

interface ColumnProps {
  column: ColumnType
  activities: Activity[]
  users: User[]
  rooms: Room[]
  today: string
  onAddActivity: (columnId: string, draft: WorkOrderDraft) => void
  onToggleSubtask: (activityId: string, subtaskId: string) => void
  onAddSubtask: (activityId: string, title: string) => void
  onToggleDone: (activityId: string) => void
  onDelete: (activityId: string) => void
  onUpdateStatus: (activityId: string, status: Activity['status']) => void
}

export function Column({
  column,
  activities,
  users,
  rooms,
  today,
  onAddActivity,
  onToggleSubtask,
  onAddSubtask,
  onToggleDone,
  onDelete,
  onUpdateStatus,
}: ColumnProps) {
  const [showModal, setShowModal] = useState(false)
  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  return (
    <section
      className={`board-column ${isOver ? 'column-over' : ''}`}
      ref={setNodeRef}
    >
      <header className="column-header" style={{ background: column.color }}>
        <h2>
          {column.title}
          <span className="column-count">{activities.length}</span>
        </h2>
      </header>

      <button
        type="button"
        className="add-task-btn"
        onClick={() => setShowModal(true)}
      >
        + کار جدید
      </button>

      <div className="column-body">
        <SortableContext
          items={activities.map((a) => a.id)}
          strategy={verticalListSortingStrategy}
        >
          {activities.map((activity) => (
            <TaskCard
              key={activity.id}
              activity={activity}
              users={users}
              onToggleSubtask={onToggleSubtask}
              onAddSubtask={onAddSubtask}
              onToggleDone={onToggleDone}
              onDelete={onDelete}
              onUpdateStatus={onUpdateStatus}
            />
          ))}
        </SortableContext>
      </div>

      {showModal && (
        <AddActivityModal
          columnTitle={column.title}
          users={users}
          rooms={rooms}
          today={today}
          onClose={() => setShowModal(false)}
          onSubmit={(data) => {
            onAddActivity(column.id, data)
            setShowModal(false)
          }}
        />
      )}
    </section>
  )
}
