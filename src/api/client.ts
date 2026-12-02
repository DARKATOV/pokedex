import { cleanFlavorText, formatName, normalizeQuery } from '../lib/format.ts'
import { isTypeName, type TypeName } from '../lib/types.ts'
import type { EvolutionNode, Pokemon, PokemonSummary, Species, StatKey } from './models.ts'
import type {
  AbilityResponse,
  ChainLink,
  EvolutionChainResponse,
  EvolutionDetail,
  ListResponse,
  LocalizedName,
  PokemonResponse,
  SpeciesResponse,
  TypeResponse,
} from './pokeapi.ts'

export const API_URL = 'https://pokeapi.co/api/v2'
export const ARTWORK_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork'

export class NotFoundError extends Error {
  constructor(what: string) {
    super(`No existe ningún Pokémon «${what}».`)
    this.name = 'NotFoundError'
  }
}

export class NetworkError extends Error {
  constructor(message = 'No se pudo conectar con PokeAPI. Revisa tu conexión.') {
    super(message)
    this.name = 'NetworkError'
  }
}

const cache = new Map<string, Promise<unknown>>()

/** Clears the in-memory cache (used by tests). */
export const clearCache = () => cache.clear()

/**
 * Returns the same promise for the same key until it fails. Components
 * read these promises with React's `use()`, which needs them to be stable
 * across renders.
 */
function remember<T>(key: string, load: () => Promise<T>): Promise<T> {
  const cached = cache.get(key)
  if (cached) return cached as Promise<T>
  const promise = load()
  cache.set(key, promise)
  promise.catch(() => cache.delete(key))
  return promise
}

/**
 * GETs a PokeAPI path once: concurrent and later calls share the same
 * promise. Failed requests are evicted so they can be retried.
 */
export function getJson<T>(path: string): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_URL}/${path}`
  return remember(url, async () => {
    let response: Response
    try {
      response = await fetch(url)
    } catch {
      throw new NetworkError()
    }
    if (response.status === 404) throw new NotFoundError(path.split('/').at(-1) ?? path)
    if (!response.ok) throw new NetworkError(`PokeAPI respondió con el código ${response.status}.`)
    return (await response.json()) as T
  })
}

/** `https://pokeapi.co/api/v2/pokemon-species/25/` → 25 */
export function idFromUrl(url: string): number {
  const match = /\/(\d+)\/?$/.exec(url)
  if (!match?.[1]) throw new Error(`URL sin id: ${url}`)
  return Number(match[1])
}

export const artworkUrl = (id: number) => `${ARTWORK_URL}/${id}.png`

/** Every species (one entry per Pokémon, no alternate forms), by number. */
export function getSpeciesIndex(): Promise<PokemonSummary[]> {
  return remember('model:species-index', async () => {
    const data = await getJson<ListResponse>('pokemon-species?limit=100000')
    return data.results.map((r) => ({ id: idFromUrl(r.url), name: r.name })).sort((a, b) => a.id - b.id)
  })
}

export function getPokemon(idOrName: string | number): Promise<Pokemon> {
  const key = normalizeQuery(String(idOrName))
  if (key === '') return Promise.reject(new NotFoundError(String(idOrName)))
  return remember(`model:pokemon:${key}`, () => loadPokemon(key))
}

async function loadPokemon(key: string): Promise<Pokemon> {
  const data = await getJson<PokemonResponse>(`pokemon/${key}`)
  const artwork = data.sprites.other?.['official-artwork']
  return {
    id: data.id,
    name: data.name,
    height: data.height / 10,
    weight: data.weight / 10,
    types: data.types
      .slice()
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name)
      .filter(isTypeName),
    abilities: data.abilities
      .slice()
      .sort((a, b) => a.slot - b.slot)
      .map((a) => ({ name: a.ability.name, hidden: a.is_hidden })),
    stats: data.stats.map((s) => ({ key: s.stat.name as StatKey, value: s.base_stat })),
    artwork: artwork?.front_default ?? data.sprites.front_default,
    shiny: artwork?.front_shiny ?? null,
    cry: data.cries?.latest ?? data.cries?.legacy ?? null,
    speciesId: idFromUrl(data.species.url),
  }
}

const inSpanish = <T extends { language: { name: string } }>(entries: T[]) =>
  entries.find((e) => e.language.name === 'es') ?? entries.find((e) => e.language.name === 'en')

export function getSpecies(id: number): Promise<Species> {
  return remember(`model:species:${id}`, () => loadSpecies(id))
}

async function loadSpecies(id: number): Promise<Species> {
  const data = await getJson<SpeciesResponse>(`pokemon-species/${id}`)
  const flavor = data.flavor_text_entries.filter((e) => e.language.name === 'es').at(-1) ?? inSpanish(data.flavor_text_entries)
  const generation = /generation-([ivx]+)$/.exec(data.generation.name)?.[1]
  return {
    id: data.id,
    displayName: inSpanish(data.names)?.name ?? formatName(data.name),
    genus: inSpanish(data.genera)?.genus ?? null,
    description: flavor ? cleanFlavorText(flavor.flavor_text) : null,
    evolutionChainUrl: data.evolution_chain?.url ?? null,
    generation: generation ? romanToNumber(generation) : null,
    isLegendary: data.is_legendary,
    isMythical: data.is_mythical,
  }
}

function romanToNumber(roman: string): number {
  const values: Record<string, number> = { i: 1, v: 5, x: 10 }
  let total = 0
  for (let i = 0; i < roman.length; i++) {
    const current = values[roman[i]!] ?? 0
    const next = values[roman[i + 1] ?? ''] ?? 0
    total += current < next ? -current : current
  }
  return total
}

/** Ids of the Pokémon of a type, limited to the main species. */
export function getTypeMembers(type: TypeName, maxId: number): Promise<number[]> {
  return remember(`model:type:${type}:${maxId}`, async () => {
    const data = await getJson<TypeResponse>(`type/${type}`)
    return data.pokemon
      .map((p) => idFromUrl(p.pokemon.url))
      .filter((id) => id <= maxId)
      .sort((a, b) => a - b)
  })
}

/** Spanish ability name; falls back to the formatted slug if PokeAPI fails. */
export function getAbilityName(name: string): Promise<string> {
  return remember(`model:ability:${name}`, async () => {
    try {
      const data = await getJson<AbilityResponse>(`ability/${name}`)
      return localized(data.names) ?? formatName(name)
    } catch {
      return formatName(name)
    }
  })
}

const localized = (names: LocalizedName[]) => inSpanish(names)?.name

const ITEMS: Record<string, string> = {
  'fire-stone': 'Piedra Fuego',
  'water-stone': 'Piedra Agua',
  'thunder-stone': 'Piedra Trueno',
  'leaf-stone': 'Piedra Hoja',
  'moon-stone': 'Piedra Lunar',
  'sun-stone': 'Piedra Solar',
  'shiny-stone': 'Piedra Día',
  'dusk-stone': 'Piedra Noche',
  'dawn-stone': 'Piedra Alba',
  'ice-stone': 'Piedra Hielo',
}

/** Short Spanish description of an evolution requirement. */
export function describeEvolution(detail: EvolutionDetail | undefined): string | null {
  if (!detail) return null
  const parts: string[] = []
  const item = detail.item ? (ITEMS[detail.item.name] ?? formatName(detail.item.name)) : null
  switch (detail.trigger.name) {
    case 'level-up':
      if (detail.min_level) parts.push(`Nivel ${detail.min_level}`)
      else if (detail.min_happiness) parts.push('Amistad')
      else if (detail.known_move) parts.push(`Sabiendo ${formatName(detail.known_move.name)}`)
      else parts.push('Subir de nivel')
      break
    case 'use-item':
      parts.push(item ? `Usar ${item}` : 'Usar objeto')
      break
    case 'trade':
      parts.push(detail.held_item ? `Intercambio con ${formatName(detail.held_item.name)}` : 'Intercambio')
      break
    default:
      parts.push('Condición especial')
  }
  if (detail.time_of_day === 'day') parts.push('de día')
  if (detail.time_of_day === 'night') parts.push('de noche')
  return parts.join(' ')
}

/**
 * Flattens an evolution chain into stages. Each stage is a list because
 * chains can branch (Eevee has eight evolutions in one stage).
 */
export function getEvolutionStages(url: string): Promise<EvolutionNode[][]> {
  return remember(`model:evolution:${url}`, () => loadEvolutionStages(url))
}

async function loadEvolutionStages(url: string): Promise<EvolutionNode[][]> {
  const data = await getJson<EvolutionChainResponse>(url)
  const stages: EvolutionNode[][] = []
  const visit = (link: ChainLink, depth: number) => {
    ;(stages[depth] ??= []).push({
      id: idFromUrl(link.species.url),
      name: link.species.name,
      condition: depth === 0 ? null : describeEvolution(link.evolution_details.at(-1)),
    })
    for (const next of link.evolves_to) visit(next, depth + 1)
  }
  visit(data.chain, 0)
  return stages
}
