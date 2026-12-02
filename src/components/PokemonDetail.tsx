import { Suspense, use, useEffect, useState } from 'react'

import { getAbilityName, getPokemon, getSpecies, getSpeciesIndex } from '../api/client.ts'
import { hrefFor } from '../hooks/useHashRoute.ts'
import { formatHeight, formatName, formatNumber, formatWeight } from '../lib/format.ts'
import { TYPES } from '../lib/types.ts'
import { EvolutionChain } from './EvolutionChain.tsx'
import { Loading } from './Loading.tsx'
import { StatBars } from './StatBars.tsx'
import { TypeBadge } from './TypeBadge.tsx'

function AbilityName({ name }: { name: string }) {
  return <>{use(getAbilityName(name))}</>
}

const randomId = (total: number) => 1 + Math.floor(Math.random() * total)

function playCry(url: string) {
  const audio = new Audio(url)
  audio.volume = 0.4
  audio.play().catch(() => {
    // autoplay blocked or format not supported (Safari and OGG): ignore
  })
}

export function PokemonDetail({ id }: { id: string }) {
  const pokemon = use(getPokemon(id))
  const species = use(getSpecies(pokemon.speciesId))
  const total = use(getSpeciesIndex()).length
  const [shiny, setShiny] = useState(false)
  const name = species.displayName
  const mainColor = TYPES[pokemon.types[0] ?? 'normal'].color
  const accentColor = TYPES[pokemon.types[1] ?? pokemon.types[0] ?? 'normal'].color
  const prev = pokemon.speciesId > 1 ? pokemon.speciesId - 1 : null
  const next = pokemon.speciesId < total ? pokemon.speciesId + 1 : null
  const image = shiny && pokemon.shiny ? pokemon.shiny : pokemon.artwork

  useEffect(() => {
    document.title = `${name} ${formatNumber(pokemon.id)} · Pokédex`
    return () => {
      document.title = 'Pokédex · React + TypeScript'
    }
  }, [name, pokemon.id])

  return (
    <article className="detail" aria-labelledby="pokemon-name" style={{ '--main': mainColor, '--accent': accentColor } as React.CSSProperties}>
      <nav className="detail-nav" aria-label="Navegación entre Pokémon">
        <a href={hrefFor.explore()}>← Volver</a>
        <span className="detail-nav-pages">
          {prev && <a href={hrefFor.pokemon(prev)} rel="prev">‹ {formatNumber(prev)}</a>}
          <button type="button" className="link" onClick={() => (window.location.hash = hrefFor.pokemon(randomId(total)))}>
            Aleatorio
          </button>
          {next && <a href={hrefFor.pokemon(next)} rel="next">{formatNumber(next)} ›</a>}
        </span>
      </nav>

      <div className="detail-hero">
        <div className="detail-art">
          {image ? <img src={image} alt={`${name}${shiny ? ' variocolor' : ''}`} width="475" height="475" /> : <div className="no-art">Sin imagen</div>}
          <div className="detail-art-actions">
            {pokemon.shiny && (
              <button type="button" className="pill" aria-pressed={shiny} onClick={() => setShiny((s) => !s)}>
                ✦ Variocolor
              </button>
            )}
            {pokemon.cry && (
              <button type="button" className="pill" onClick={() => playCry(pokemon.cry!)}>
                ♪ Grito
              </button>
            )}
          </div>
        </div>

        <div className="detail-info">
          <p className="detail-number">{formatNumber(pokemon.id)}</p>
          <h1 id="pokemon-name">{name}</h1>
          {species.genus && <p className="muted detail-genus">{species.genus}</p>}
          <p className="badges">
            {pokemon.types.map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
            {species.isLegendary && <span className="tag">Legendario</span>}
            {species.isMythical && <span className="tag">Singular</span>}
          </p>
          {species.description && <p className="detail-description">{species.description}</p>}

          <dl className="facts">
            <div>
              <dt>Altura</dt>
              <dd>{formatHeight(pokemon.height)}</dd>
            </div>
            <div>
              <dt>Peso</dt>
              <dd>{formatWeight(pokemon.weight)}</dd>
            </div>
            {species.generation && (
              <div>
                <dt>Generación</dt>
                <dd>{species.generation}.ª</dd>
              </div>
            )}
            <div className="facts-wide">
              <dt>Habilidades</dt>
              <dd>
                <ul className="abilities">
                  {pokemon.abilities.map((ability) => (
                    <li key={ability.name}>
                      <Suspense fallback={formatName(ability.name)}>
                        <AbilityName name={ability.name} />
                      </Suspense>
                      {ability.hidden && <span className="muted"> (oculta)</span>}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="panel" aria-labelledby="stats-title">
        <h2 id="stats-title">Estadísticas base</h2>
        <StatBars stats={pokemon.stats} />
      </section>

      {species.evolutionChainUrl && (
        <section className="panel" aria-labelledby="evolution-title">
          <h2 id="evolution-title">Evoluciones</h2>
          <Suspense fallback={<Loading label="Cargando evoluciones…" />}>
            <EvolutionChain url={species.evolutionChainUrl} currentId={pokemon.speciesId} />
          </Suspense>
        </section>
      )}
    </article>
  )
}
