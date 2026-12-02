import { use, useState } from 'react'

import { getSpeciesIndex, getTypeMembers } from '../api/client.ts'
import { TYPES, type TypeName } from '../lib/types.ts'
import { PokemonCard } from './PokemonCard.tsx'
import { TypeFilter } from './TypeFilter.tsx'

export const PAGE_SIZE = 24

const numberFormat = new Intl.NumberFormat('es-ES')

export function Explorer({ type }: { type: TypeName | null }) {
  const index = use(getSpeciesIndex())
  const ids = type ? use(getTypeMembers(type, index.length)) : index.map((p) => p.id)
  const names = new Map(index.map((p) => [p.id, p.name]))
  const [visible, setVisible] = useState(PAGE_SIZE)
  const shown = ids.slice(0, visible)

  return (
    <section aria-labelledby="explorer-title">
      <div className="explorer-head">
        <h1 id="explorer-title">{type ? `Pokémon de tipo ${TYPES[type].label}` : 'Todos los Pokémon'}</h1>
        <p className="muted">
          {numberFormat.format(ids.length)} Pokémon · busca por nombre o número, o filtra por tipo
        </p>
      </div>
      <TypeFilter active={type} />
      <ul className="grid">
        {shown.map((id) => (
          <PokemonCard key={id} id={id} name={names.get(id) ?? String(id)} />
        ))}
      </ul>
      {visible < ids.length && (
        <div className="more">
          <button type="button" className="btn" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Cargar más
          </button>
          <span className="muted">
            {shown.length} de {numberFormat.format(ids.length)}
          </span>
        </div>
      )}
    </section>
  )
}
