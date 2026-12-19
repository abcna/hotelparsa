import { useCallback, useEffect, useState } from 'react'
import { initialData } from '../data/initialData'
import type {
  Activity,
  BoardState,
  Guest,
  GuestDraft,
  Room,
  RoomStatus,
  SubTask,
  TaskStatus,
  WorkOrderDraft,
} from '../types'
import { defaultChecklist, uid } from '../utils/helpers'

const STORAGE_KEY = 'parsa-hotel-ops-v1'

function loadState(): BoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as BoardState
      if (parsed.guests && parsed.hotelName) return parsed
    }
  } catch {
    /* ignore */
  }
  return structuredClone(initialData)
}

function applyGuestToRooms(
  rooms: Room[],
  guest: Guest,
  previousRoom?: string,
): Room[] {
  return rooms.map((room) => {
    if (previousRoom && room.number === previousRoom && room.number !== guest.roomNumber) {
      return {
        ...room,
        guestId: undefined,
        guestName: undefined,
        checkIn: undefined,
        checkOut: undefined,
        status: room.status === 'occupied' ? 'vacant_dirty' : room.status,
      }
    }
    if (guest.status === 'active' && guest.roomNumber && room.number === guest.roomNumber) {
      return {
        ...room,
        guestId: guest.id,
        guestName: guest.name,
        checkIn: guest.checkIn,
        checkOut: guest.checkOut,
        vip: guest.vip || room.vip,
        status: room.status === 'out_of_order' ? room.status : 'occupied',
      }
    }
    return room
  })
}

function releaseRoom(rooms: Room[], roomNumber?: string): Room[] {
  if (!roomNumber) return rooms
  return rooms.map((room) =>
    room.number === roomNumber
      ? {
          ...room,
          guestId: undefined,
          guestName: undefined,
          checkIn: undefined,
          checkOut: undefined,
          status: room.status === 'occupied' ? 'vacant_dirty' : room.status,
        }
      : room,
  )
}

function syncRoomFromTicket(
  rooms: BoardState['rooms'],
  ticket: Activity,
): BoardState['rooms'] {
  if (!ticket.roomNumber) return rooms
  return rooms.map((room) => {
    if (room.number !== ticket.roomNumber) return room

    if (ticket.kind === 'maintenance' && ticket.status !== 'done') {
      return {
        ...room,
        status: 'out_of_order' as RoomStatus,
        oooReason: ticket.title,
      }
    }

    if (ticket.status === 'done') {
      if (ticket.kind === 'inspection' || ticket.kind === 'vip_setup') {
        return { ...room, status: 'inspected', oooReason: undefined }
      }
      if (ticket.kind === 'maintenance') {
        return {
          ...room,
          status: room.status === 'out_of_order' ? 'vacant_dirty' : room.status,
          oooReason: undefined,
        }
      }
      if (
        ticket.kind === 'checkout_clean' ||
        ticket.kind === 'stayover' ||
        ticket.kind === 'turndown'
      ) {
        return { ...room, status: 'vacant_clean' }
      }
    }

    if (
      ticket.columnId === 'col-inspect' &&
      (ticket.kind === 'checkout_clean' || ticket.kind === 'vip_setup')
    ) {
      return { ...room, status: 'vacant_clean' }
    }

    return room
  })
}

export function useHotel() {
  const [board, setBoard] = useState<BoardState>(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board))
  }, [board])

  const resetBoard = useCallback(() => {
    setBoard(structuredClone(initialData))
  }, [])

  const addActivity = useCallback((columnId: string, draft: WorkOrderDraft) => {
    const activity: Activity = {
      id: uid('w'),
      title: draft.title.trim(),
      description: draft.description,
      columnId,
      assigneeIds: draft.assigneeIds,
      subtasks: defaultChecklist(draft.kind),
      tags: [],
      status: draft.status ?? 'todo',
      dueDate: draft.dueDate,
      dueTime: draft.dueTime,
      createdAt: new Date().toISOString().slice(0, 10),
      roomNumber: draft.roomNumber,
      guestName: draft.guestName,
      kind: draft.kind,
      priority: draft.priority,
      shift: draft.shift,
      floor: draft.roomNumber ? Number(draft.roomNumber[0]) : undefined,
    }
    setBoard((prev) => {
      const activities = [...prev.activities, activity]
      return {
        ...prev,
        activities,
        rooms: syncRoomFromTicket(prev.rooms, activity),
      }
    })
    return activity.id
  }, [])

  const updateActivity = useCallback((id: string, patch: Partial<Activity>) => {
    setBoard((prev) => {
      const activities = prev.activities.map((a) =>
        a.id === id ? { ...a, ...patch } : a,
      )
      const updated = activities.find((a) => a.id === id)
      return {
        ...prev,
        activities,
        rooms: updated ? syncRoomFromTicket(prev.rooms, updated) : prev.rooms,
      }
    })
  }, [])

  const deleteActivity = useCallback((id: string) => {
    setBoard((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== id),
    }))
  }, [])

  const moveActivity = useCallback((id: string, columnId: string) => {
    setBoard((prev) => {
      const activities = prev.activities.map((a) => {
        if (a.id !== id) return a
        const status: TaskStatus =
          columnId === 'col-done'
            ? 'done'
            : columnId === 'col-queue'
              ? 'todo'
              : a.status === 'done'
                ? 'in_progress'
                : a.status === 'todo'
                  ? 'in_progress'
                  : a.status
        return { ...a, columnId, status }
      })
      const updated = activities.find((a) => a.id === id)
      return {
        ...prev,
        activities,
        rooms: updated ? syncRoomFromTicket(prev.rooms, updated) : prev.rooms,
      }
    })
  }, [])

  const toggleSubtask = useCallback((activityId: string, subtaskId: string) => {
    setBoard((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => {
        if (a.id !== activityId) return a
        const subtasks = a.subtasks.map((s) =>
          s.id === subtaskId ? { ...s, completed: !s.completed } : s,
        )
        const allDone =
          subtasks.length > 0 && subtasks.every((s) => s.completed)
        return {
          ...a,
          subtasks,
          status: allDone
            ? ('done' as TaskStatus)
            : a.status === 'done'
              ? 'in_progress'
              : a.status,
        }
      }),
    }))
  }, [])

  const addSubtask = useCallback((activityId: string, title: string) => {
    const subtask: SubTask = {
      id: uid('s'),
      title: title.trim(),
      completed: false,
    }
    setBoard((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === activityId
          ? {
              ...a,
              subtasks: [...a.subtasks, subtask],
              status: a.status === 'done' ? 'in_progress' : a.status,
            }
          : a,
      ),
    }))
  }, [])

  const toggleActivityDone = useCallback((activityId: string) => {
    setBoard((prev) => {
      const activities = prev.activities.map((a) => {
        if (a.id !== activityId) return a
        const nextDone = a.status !== 'done'
        return {
          ...a,
          status: nextDone ? ('done' as TaskStatus) : ('todo' as TaskStatus),
          columnId: nextDone ? 'col-done' : a.columnId === 'col-done' ? 'col-queue' : a.columnId,
          subtasks: a.subtasks.map((s) => ({
            ...s,
            completed: nextDone ? true : s.completed,
          })),
        }
      })
      const updated = activities.find((a) => a.id === activityId)
      return {
        ...prev,
        activities,
        rooms: updated ? syncRoomFromTicket(prev.rooms, updated) : prev.rooms,
      }
    })
  }, [])

  const setRoomStatus = useCallback(
    (roomId: string, status: RoomStatus, oooReason?: string) => {
      setBoard((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === roomId
            ? {
                ...r,
                status,
                oooReason: status === 'out_of_order' ? oooReason : undefined,
              }
            : r,
        ),
      }))
    },
    [],
  )

  const setShiftNote = useCallback((shiftNote: string) => {
    setBoard((prev) => ({ ...prev, shiftNote }))
  }, [])

  const addGuest = useCallback((draft: GuestDraft) => {
    const guest: Guest = {
      id: uid('g'),
      name: draft.name.trim(),
      phone: draft.phone?.trim() || undefined,
      roomNumber: draft.roomNumber || undefined,
      checkIn: draft.checkIn || undefined,
      checkOut: draft.checkOut || undefined,
      status: 'active',
      vip: draft.vip,
      notes: draft.notes?.trim() || undefined,
    }
    setBoard((prev) => ({
      ...prev,
      guests: [...prev.guests, guest],
      rooms: applyGuestToRooms(prev.rooms, guest),
    }))
    return guest.id
  }, [])

  const updateGuest = useCallback((id: string, draft: GuestDraft) => {
    setBoard((prev) => {
      const current = prev.guests.find((g) => g.id === id)
      if (!current) return prev
      const next: Guest = {
        ...current,
        name: draft.name.trim(),
        phone: draft.phone?.trim() || undefined,
        roomNumber: draft.roomNumber || undefined,
        checkIn: draft.checkIn || undefined,
        checkOut: draft.checkOut || undefined,
        vip: draft.vip,
        notes: draft.notes?.trim() || undefined,
      }
      return {
        ...prev,
        guests: prev.guests.map((g) => (g.id === id ? next : g)),
        rooms: applyGuestToRooms(prev.rooms, next, current.roomNumber),
      }
    })
  }, [])

  const checkoutGuest = useCallback((id: string) => {
    setBoard((prev) => {
      const current = prev.guests.find((g) => g.id === id)
      if (!current) return prev
      return {
        ...prev,
        guests: prev.guests.map((g) =>
          g.id === id ? { ...g, status: 'checked_out' as const } : g,
        ),
        rooms: releaseRoom(prev.rooms, current.roomNumber),
      }
    })
  }, [])

  const deleteGuest = useCallback((id: string) => {
    setBoard((prev) => {
      const current = prev.guests.find((g) => g.id === id)
      if (!current) return prev
      return {
        ...prev,
        guests: prev.guests.filter((g) => g.id !== id),
        rooms:
          current.status === 'active'
            ? releaseRoom(prev.rooms, current.roomNumber)
            : prev.rooms,
      }
    })
  }, [])

  return {
    board,
    resetBoard,
    addActivity,
    updateActivity,
    deleteActivity,
    moveActivity,
    toggleSubtask,
    addSubtask,
    toggleActivityDone,
    setRoomStatus,
    setShiftNote,
    addGuest,
    updateGuest,
    checkoutGuest,
    deleteGuest,
  }
}
