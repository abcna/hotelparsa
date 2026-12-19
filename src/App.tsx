import { useState } from 'react'
import { Board } from './components/Board'
import { Dashboard } from './components/Dashboard'
import { Header } from './components/Header'
import { RoomsMap } from './components/RoomsMap'
import { StatsBar } from './components/StatsBar'
import { SubNav } from './components/SubNav'
import { TaskListView } from './components/TaskListView'
import { useHotel } from './hooks/useHotel'

export default function App() {
  const {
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
  } = useHotel()

  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('dashboard')

  return (
    <div className="app">
      <Header
        hotelName={board.hotelName}
        today={board.today}
        search={search}
        onSearchChange={setSearch}
        onReset={resetBoard}
      />
      <SubNav active={tab} onChange={setTab} />
      <StatsBar board={board} />

      {tab === 'dashboard' && (
        <Dashboard
          board={board}
          onShiftNote={setShiftNote}
          onAddGuest={addGuest}
          onUpdateGuest={updateGuest}
          onCheckoutGuest={checkoutGuest}
          onDeleteGuest={deleteGuest}
        />
      )}

      {tab === 'rooms' && (
        <RoomsMap
          board={board}
          search={search}
          onSetRoomStatus={setRoomStatus}
        />
      )}

      {tab === 'board' && (
        <Board
          board={board}
          search={search}
          onAddActivity={addActivity}
          onMoveActivity={moveActivity}
          onToggleSubtask={toggleSubtask}
          onAddSubtask={addSubtask}
          onToggleDone={toggleActivityDone}
          onDelete={deleteActivity}
          onUpdateActivity={updateActivity}
        />
      )}

      {tab === 'tasks' && (
        <TaskListView
          board={board}
          search={search}
          onToggleDone={toggleActivityDone}
          onToggleSubtask={toggleSubtask}
        />
      )}
    </div>
  )
}
