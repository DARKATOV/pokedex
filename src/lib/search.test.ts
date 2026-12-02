import { describe, expect, it } from 'vitest'

import type { PokemonSummary } from '../api/models.ts'
import { findMatches } from './search.ts'

const index: PokemonSummary[] = [
  { id: 1, name: 'bulbasaur' },
  { id: 25, name: 'pikachu' },
  { id: 26, name: 'raichu' },
  { id: 172, name: 'pichu' },
  { id: 250, name: 'ho-oh' },
  { id: 251, name: 'celebi' },
  { id: 2, name: 'ivysaur' },
]

describe('findMatches', () => {
  it('ranks name prefixes before matches inside the name', () => {
    expect(findMatches(index, 'chu').map((p) => p.name)).toEqual(['pikachu', 'raichu', 'pichu'])
    expect(findMatches(index, 'pi').map((p) => p.name)).toEqual(['pikachu', 'pichu'])
  })

  it('matches numbers exactly first, then by prefix', () => {
    expect(findMatches(index, '25').map((p) => p.id)).toEqual([25, 250, 251])
    expect(findMatches(index, '#0025').map((p) => p.id)).toEqual([25, 250, 251])
  })

  it('normalises the query', () => {
    expect(findMatches(index, '  Ho Oh ').map((p) => p.id)).toEqual([250])
  })

  it('limits the results and ignores empty queries', () => {
    expect(findMatches(index, 'a', 2)).toHaveLength(2)
    expect(findMatches(index, '   ')).toEqual([])
  })
})
