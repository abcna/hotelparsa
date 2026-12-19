import { formatPersianDay } from '../utils/helpers'

interface HeaderProps {
  hotelName: string
  today: string
  search: string
  onSearchChange: (value: string) => void
  onReset: () => void
}

export function Header({
  hotelName,
  today,
  search,
  onSearchChange,
  onReset,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <span className="brand-logo" aria-hidden>
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#c9a227" />
            <path
              d="M6 24V12l10-6 10 6v12H6zm4-2h4v-6h4v6h4V13.2L16 9.4 10 13.2V22z"
              fill="#1c1917"
            />
          </svg>
        </span>
        <div className="brand-text">
          <span className="brand-mark">{hotelName}</span>
          <span className="brand-sub">عملیات روزانه · {formatPersianDay(today)}</span>
        </div>
      </div>

      <div className="header-search">
        <svg
          className="search-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          placeholder="جستجو اتاق، مهمان یا کار..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="جستجو"
        />
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="icon-btn"
          title="بازنشانی داده نمونه"
          onClick={onReset}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
        </button>
        <button type="button" className="icon-btn profile-btn" title="مدیر عملیات">
          م
        </button>
      </div>
    </header>
  )
}
