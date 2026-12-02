import { Suspense, use } from 'react'

import { artworkUrl, getPokemon } from '../api/client.ts'
import { hrefFor } from '../hooks/useHashRoute.ts'
import { formatName, formatNumber } from '../lib/format.ts'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { TypeBadge } from './TypeBadge.tsx'

function CardTypes({ id }: { id: number }) {
  const pokemon = use(getPokemon(id))
  return (
    <span className="badges">
      {pokemon.types.map((type) => (
        <TypeBadge key={type} type={type} />
      ))}
    </span>
  )
}

const BadgesPlaceholder = () => <span className="badges is-placeholder" aria-hidden="true" />

export function PokemonCard({ id, name }: { id: number; name: string }) {
  return (
    <li>
      <a className="card" href={hrefFor.pokemon(id)}>
        <img src={artworkUrl(id)} alt="" width="160" height="160" loading="lazy" decoding="async" />
        <span className="card-number">{formatNumber(id)}</span>
        <span className="card-name">{formatName(name)}</span>
        <ErrorBoundary resetKey={id} fallback={BadgesPlaceholder}>
          <Suspense fallback={<BadgesPlaceholder />}>
            <CardTypes id={id} />
          </Suspense>
        </ErrorBoundary>
      </a>
    </li>
  )
}
