const TABS = [
  { id: 'dashboard', label: 'داشبورد شیفت' },
  { id: 'rooms', label: 'نقشه اتاق‌ها' },
  { id: 'board', label: 'بورد عملیات' },
  { id: 'tasks', label: 'لیست کارها' },
] as const

interface SubNavProps {
  active: string
  onChange: (id: string) => void
}

export function SubNav({ active, onChange }: SubNavProps) {
  return (
    <nav className="sub-nav">
      <div className="sub-nav-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`sub-nav-tab ${active === tab.id ? 'active' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  )
}
