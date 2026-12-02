/** Subset of the PokeAPI v2 responses used by the app. */

export interface NamedResource {
  name: string
  url: string
}

export interface ListResponse {
  count: number
  results: NamedResource[]
}

export interface PokemonResponse {
  id: number
  name: string
  height: number // decimetres
  weight: number // hectograms
  types: { slot: number; type: NamedResource }[]
  abilities: { ability: NamedResource; is_hidden: boolean; slot: number }[]
  stats: { base_stat: number; stat: NamedResource }[]
  sprites: {
    front_default: string | null
    other?: { 'official-artwork'?: { front_default: string | null; front_shiny: string | null } }
  }
  species: NamedResource
  cries?: { latest: string | null; legacy: string | null }
}

export interface LocalizedName {
  name: string
  language: NamedResource
}

export interface SpeciesResponse {
  id: number
  name: string
  names: LocalizedName[]
  genera: { genus: string; language: NamedResource }[]
  flavor_text_entries: { flavor_text: string; language: NamedResource; version: NamedResource }[]
  evolution_chain: { url: string } | null
  generation: NamedResource
  is_legendary: boolean
  is_mythical: boolean
}

export interface EvolutionDetail {
  trigger: NamedResource
  min_level: number | null
  min_happiness: number | null
  item: NamedResource | null
  held_item: NamedResource | null
  known_move: NamedResource | null
  time_of_day: string
}

export interface ChainLink {
  species: NamedResource
  evolution_details: EvolutionDetail[]
  evolves_to: ChainLink[]
}

export interface EvolutionChainResponse {
  id: number
  chain: ChainLink
}

export interface TypeResponse {
  name: string
  pokemon: { pokemon: NamedResource; slot: number }[]
}

export interface AbilityResponse {
  name: string
  names: LocalizedName[]
}
