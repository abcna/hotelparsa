interface ProgressBarProps {
  percent: number
}

export function ProgressBar({ percent }: ProgressBarProps) {
  const color =
    percent === 100 ? '#28a745' : percent >= 50 ? '#20c997' : '#6c757d'

  return (
    <div className="progress-row">
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${percent}%`, background: color }}
        />
      </div>
      <span className="progress-label" style={{ color }}>
        {percent}٪
      </span>
    </div>
  )
}
