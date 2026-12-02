import { TYPES, type TypeName } from '../lib/types.ts'

export function TypeBadge({ type }: { type: TypeName }) {
  const { label, color } = TYPES[type]
  return (
    <span className="type-badge" style={{ '--type': color } as React.CSSProperties}>
      {label}
    </span>
  )
}
