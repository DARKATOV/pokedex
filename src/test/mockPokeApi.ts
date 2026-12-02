import { vi } from 'vitest'

import abilityAdaptability from './fixtures/ability-adaptability.json'
import abilityAnticipation from './fixtures/ability-anticipation.json'
import abilityLightningRod from './fixtures/ability-lightning-rod.json'
import abilityRunAway from './fixtures/ability-run-away.json'
import abilityStatic from './fixtures/ability-static.json'
import evolution10 from './fixtures/evolution-chain-10.json'
import evolution67 from './fixtures/evolution-chain-67.json'
import pokemon133 from './fixtures/pokemon-133.json'
import pokemon25 from './fixtures/pokemon-25.json'
import species133 from './fixtures/pokemon-species-133.json'
import species25 from './fixtures/pokemon-species-25.json'
import speciesIndex from './fixtures/pokemon-species.json'
import typeElectric from './fixtures/type-electric.json'

/** Real PokeAPI responses (trimmed) served by path. */
export const ROUTES: Record<string, unknown> = {
  'pokemon-species?limit=100000': speciesIndex,
  'pokemon/25': pokemon25,
  'pokemon/pikachu': pokemon25,
  'pokemon/133': pokemon133,
  'pokemon/eevee': pokemon133,
  'pokemon-species/25': species25,
  'pokemon-species/133': species133,
  'evolution-chain/10': evolution10,
  'evolution-chain/67': evolution67,
  'ability/static': abilityStatic,
  'ability/lightning-rod': abilityLightningRod,
  'ability/run-away': abilityRunAway,
  'ability/adaptability': abilityAdaptability,
  'ability/anticipation': abilityAnticipation,
  'type/electric': typeElectric,
}

interface Options {
  /** Paths (without the API prefix) that fail as if the network were down. */
  offline?: string[]
}

/** Minimal Pokémon for list cards whose full fixture is not needed. */
function placeholderPokemon(id: number) {
  return {
    id,
    name: `pokemon-${id}`,
    height: 10,
    weight: 100,
    types: [{ slot: 1, type: { name: 'normal', url: 'https://pokeapi.co/api/v2/type/1/' } }],
    abilities: [],
    stats: [],
    sprites: { front_default: null },
    species: { name: `pokemon-${id}`, url: `https://pokeapi.co/api/v2/pokemon-species/${id}/` },
  }
}

/** Replaces fetch with a fake PokeAPI. Unknown names answer 404. */
export function mockPokeApi({ offline = [] }: Options = {}) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    const path = url.replace('https://pokeapi.co/api/v2/', '').replace(/\/$/, '')
    if (offline.includes(path)) throw new TypeError('Failed to fetch')
    const numbered = /^pokemon\/(\d+)$/.exec(path)
    const body = ROUTES[path] ?? (numbered && Number(numbered[1]) <= 1025 ? placeholderPokemon(Number(numbered[1])) : undefined)
    if (body === undefined) return new Response('Not Found', { status: 404 })
    return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
