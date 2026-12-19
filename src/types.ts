export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'blocked'

export type RoomStatus =
  | 'occupied'
  | 'vacant_dirty'
  | 'vacant_clean'
  | 'inspected'
  | 'out_of_order'

export type RoomType = 'standard' | 'double' | 'suite'

export type WorkKind =
  | 'checkout_clean'
  | 'stayover'
  | 'turndown'
  | 'maintenance'
  | 'guest_request'
  | 'vip_setup'
  | 'inspection'
  | 'lost_found'

export type Priority = 'normal' | 'urgent' | 'vip'

export type Shift = 'morning' | 'evening' | 'night'

export type GuestStatus = 'active' | 'checked_out'

export interface User {
  id: string
  name: string
  role: string
  avatar: string
  color: string
}

export interface SubTask {
  id: string
  title: string
  completed: boolean
}

export interface Tag {
  id: string
  label: string
  color: string
}

export interface Room {
  id: string
  number: string
  floor: number
  type: RoomType
  status: RoomStatus
  guestId?: string
  guestName?: string
  checkIn?: string
  checkOut?: string
  vip?: boolean
  oooReason?: string
}

export interface Guest {
  id: string
  name: string
  phone?: string
  roomNumber?: string
  checkIn?: string
  checkOut?: string
  status: GuestStatus
  vip?: boolean
  notes?: string
}

export interface GuestDraft {
  name: string
  phone?: string
  roomNumber?: string
  checkIn?: string
  checkOut?: string
  vip?: boolean
  notes?: string
}

export interface Activity {
  id: string
  title: string
  description?: string
  columnId: string
  assigneeIds: string[]
  subtasks: SubTask[]
  tags: Tag[]
  status: TaskStatus
  dueDate?: string
  dueTime?: string
  createdAt: string
  roomNumber?: string
  guestName?: string
  kind: WorkKind
  priority: Priority
  shift: Shift
  floor?: number
}

export interface Column {
  id: string
  title: string
  color: string
  order: number
}

export interface BoardState {
  hotelName: string
  today: string
  columns: Column[]
  activities: Activity[]
  users: User[]
  rooms: Room[]
  guests: Guest[]
  shiftNote: string
}

export interface WorkOrderDraft {
  title: string
  dueDate?: string
  dueTime?: string
  assigneeIds: string[]
  status: TaskStatus
  roomNumber?: string
  guestName?: string
  kind: WorkKind
  priority: Priority
  shift: Shift
  description?: string
}
