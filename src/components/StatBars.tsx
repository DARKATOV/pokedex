import type { Pokemon } from '../api/models.ts'
import { MAX_BASE_STAT, STAT_LABELS } from '../lib/format.ts'

export function StatBars({ stats }: { stats: Pokemon['stats'] }) {
  const total = stats.reduce((sum, s) => sum + s.value, 0)
  return (
    <dl className="stats">
      {stats.map(({ key, value }) => (
        <div key={key} className="stat">
          <dt>{STAT_LABELS[key] ?? key}</dt>
          <dd>
            <span className="stat-value">{value}</span>
            <span className="stat-bar" aria-hidden="true">
              <span style={{ width: `${Math.min(100, (value / MAX_BASE_STAT) * 100)}%` }} data-level={value >= 100 ? 'high' : value >= 60 ? 'mid' : 'low'} />
            </span>
          </dd>
        </div>
      ))}
      <div className="stat stat-total">
        <dt>Total</dt>
        <dd>
          <span className="stat-value">{total}</span>
        </dd>
      </div>
    </dl>
  )
}
