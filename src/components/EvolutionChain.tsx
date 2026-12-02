import { Fragment, use } from 'react'

import { artworkUrl, getEvolutionStages } from '../api/client.ts'
import { hrefFor } from '../hooks/useHashRoute.ts'
import { formatName, formatNumber } from '../lib/format.ts'

export function EvolutionChain({ url, currentId }: { url: string; currentId: number }) {
  const stages = use(getEvolutionStages(url))
  if (stages.length < 2) return <p className="muted">Este Pokémon no evoluciona.</p>
  return (
    <ol className="evolution">
      {stages.map((stage, depth) => (
        <Fragment key={depth}>
          <li className="evolution-stage">
            <ul>
              {stage.map((node) => (
                <li key={node.id}>
                  <a href={hrefFor.pokemon(node.id)} aria-current={node.id === currentId ? 'page' : undefined}>
                    {node.condition && <span className="evolution-condition">{node.condition}</span>}
                    <img src={artworkUrl(node.id)} alt="" width="96" height="96" loading="lazy" />
                    <span className="muted">{formatNumber(node.id)}</span>
                    <b>{formatName(node.name)}</b>
                  </a>
                </li>
              ))}
            </ul>
          </li>
        </Fragment>
      ))}
    </ol>
  )
}
