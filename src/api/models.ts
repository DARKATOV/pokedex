import type { TypeName } from '../lib/types.ts'

export interface PokemonSummary {
  id: number
  name: string
}

export type StatKey = 'hp' | 'attack' | 'defense' | 'special-attack' | 'special-defense' | 'speed'

export interface Pokemon {
  id: number
  name: string
  /** Metres. */
  height: number
  /** Kilograms. */
  weight: number
  types: TypeName[]
  abilities: { name: string; hidden: boolean }[]
  stats: { key: StatKey; value: number }[]
  artwork: string | null
  shiny: string | null
  cry: string | null
  speciesId: number
}

export interface Species {
  id: number
  displayName: string
  genus: string | null
  description: string | null
  evolutionChainUrl: string | null
  generation: number | null
  isLegendary: boolean
  isMythical: boolean
}

export interface EvolutionNode {
  id: number
  name: string
  /** How it evolves from the previous stage (null for the first stage). */
  condition: string | null
}
