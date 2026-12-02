import type { PokemonSummary } from '../api/models.ts'
import { normalizeQuery } from './format.ts'

/**
 * Best matches for a query over the species index: numbers match ids
 * (exact first), names match by prefix first and then anywhere.
 */
export function findMatches(index: readonly PokemonSummary[], query: string, limit = 8): PokemonSummary[] {
  const q = normalizeQuery(query)
  if (q === '') return []
  if (/^\d+$/.test(q)) {
    const exact = index.filter((p) => String(p.id) === q)
    const partial = index.filter((p) => String(p.id).startsWith(q) && String(p.id) !== q)
    return [...exact, ...partial].slice(0, limit)
  }
  const prefix = index.filter((p) => p.name.startsWith(q))
  const inside = index.filter((p) => !p.name.startsWith(q) && p.name.includes(q))
  return [...prefix, ...inside].slice(0, limit)
}
