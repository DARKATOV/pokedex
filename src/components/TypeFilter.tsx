import { hrefFor } from '../hooks/useHashRoute.ts'
import { TYPE_NAMES, TYPES, type TypeName } from '../lib/types.ts'

export function TypeFilter({ active }: { active: TypeName | null }) {
  return (
    <nav className="type-filter" aria-label="Filtrar por tipo">
      <a href={hrefFor.explore()} aria-current={active === null ? 'page' : undefined}>
        Todos
      </a>
      {TYPE_NAMES.map((type) => (
        <a
          key={type}
          href={hrefFor.explore(type)}
          aria-current={active === type ? 'page' : undefined}
          style={{ '--type': TYPES[type].color } as React.CSSProperties}
        >
          {TYPES[type].label}
        </a>
      ))}
    </nav>
  )
}
