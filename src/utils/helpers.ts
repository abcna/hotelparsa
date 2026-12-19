import type {
  Activity,
  Guest,
  Priority,
  RoomStatus,
  RoomType,
  Shift,
  SubTask,
  TaskStatus,
  WorkKind,
} from '../types'

export function calcProgress(subtasks: SubTask[]): number {
  if (subtasks.length === 0) return 0
  const done = subtasks.filter((s) => s.completed).length
  return Math.round((done / subtasks.length) * 100)
}

export function formatPersianDate(iso?: string): string {
  if (!iso) return '—'
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(`${iso}T12:00:00`))
  } catch {
    return iso
  }
}

export function formatPersianDay(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date(`${iso}T12:00:00`))
  } catch {
    return iso
  }
}

export function isOverdue(iso?: string, status?: TaskStatus): boolean {
  if (!iso || status === 'done') return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(`${iso}T00:00:00`) < today
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'در صف',
  in_progress: 'در حال انجام',
  done: 'انجام شده',
  blocked: 'منتظر',
}

export const STATUS_COLORS: Record<TaskStatus, string> = {
  todo: '#64748b',
  in_progress: '#0f766e',
  done: '#15803d',
  blocked: '#b45309',
}

export const ROOM_STATUS_LABELS: Record<RoomStatus, string> = {
  occupied: 'رزرو',
  vacant_dirty: 'خالی کثیف',
  vacant_clean: 'خالی تمیز',
  inspected: 'آماده فروش',
  out_of_order: 'خارج از سرویس',
}

export const ROOM_STATUS_COLORS: Record<RoomStatus, string> = {
  occupied: '#1d4ed8',
  vacant_dirty: '#d97706',
  vacant_clean: '#059669',
  inspected: '#0f766e',
  out_of_order: '#be123c',
}

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  standard: 'استاندارد',
  double: 'دبل',
  suite: 'سوئیت',
}

export const KIND_LABELS: Record<WorkKind, string> = {
  checkout_clean: 'نظافت خروج',
  stayover: 'نظافت اقامت',
  turndown: 'تورنداونه',
  maintenance: 'تعمیرات',
  guest_request: 'درخواست مهمان',
  vip_setup: 'آماده‌سازی VIP',
  inspection: 'بازرسی',
  lost_found: 'اشیای گمشده',
}

export const KIND_COLORS: Record<WorkKind, string> = {
  checkout_clean: '#d97706',
  stayover: '#0891b2',
  turndown: '#7c3aed',
  maintenance: '#be123c',
  guest_request: '#2563eb',
  vip_setup: '#a16207',
  inspection: '#0f766e',
  lost_found: '#475569',
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  normal: 'عادی',
  urgent: 'فوری',
  vip: 'VIP',
}

export const PRIORITY_COLORS: Record<Priority, string> = {
  normal: '#64748b',
  urgent: '#dc2626',
  vip: '#a16207',
}

export const SHIFT_LABELS: Record<Shift, string> = {
  morning: 'شیفت صبح',
  evening: 'شیفت عصر',
  night: 'شیفت شب',
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function activeGuestForRoom(
  guests: Guest[],
  roomNumber: string,
): Guest | undefined {
  return guests.find(
    (g) => g.roomNumber === roomNumber && g.status === 'active',
  )
}

export function activitiesInColumn(
  activities: Activity[],
  columnId: string,
): Activity[] {
  return activities.filter((a) => a.columnId === columnId)
}

export function defaultChecklist(kind: WorkKind): SubTask[] {
  const map: Record<WorkKind, string[]> = {
    checkout_clean: [
      'تعویض ملحفه و حوله‌ها',
      'نظافت سرویس بهداشتی',
      'شارژ مینی‌بار و امانی‌ها',
      'بررسی خسارت و اشیای جا‌مانده',
    ],
    stayover: [
      'مرتب‌سازی تخت',
      'تعویض حوله در صورت نیاز',
      'نظافت سرویس',
      'شارژ آب و امانی',
    ],
    turndown: [
      'مرتب کردن تخت شب',
      'بستن پرده و نور ملایم',
      'حوله تمیز کنار تخت',
    ],
    maintenance: [
      'تشخیص عیب',
      'رفع مشکل',
      'تست نهایی و تحویل به خانه‌داری',
    ],
    guest_request: ['دریافت درخواست', 'اجرا', 'تأیید مهمان'],
    vip_setup: [
      'میوه و پذیرایی خوشامد',
      'تنظیم دما و نور',
      'بررسی اتاق توسط سرپرست',
    ],
    inspection: ['بازرسی چشمی', 'کنترل چک‌لیست خانه‌داری', 'تأیید آماده فروش'],
    lost_found: ['ثبت مشخصات شیء', 'محل نگهداری', 'اطلاع به مهمان'],
  }

  return map[kind].map((title, i) => ({
    id: uid(`s${i}`),
    title,
    completed: false,
  }))
}
