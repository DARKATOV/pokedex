import type { StatKey } from '../api/models.ts'

const decimal = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })

/** `#0025` */
export const formatNumber = (id: number) => `#${String(id).padStart(4, '0')}`

/** `mr-mime` → `Mr Mime`, `ho-oh` → `Ho Oh` */
export function formatName(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export const formatHeight = (metres: number) => `${decimal.format(metres)} m`
export const formatWeight = (kilograms: number) => `${decimal.format(kilograms)} kg`

export const STAT_LABELS: Record<StatKey, string> = {
  hp: 'PS',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'At. Esp.',
  'special-defense': 'Def. Esp.',
  speed: 'Velocidad',
}

/** Highest base stat any Pokémon has (Blissey's HP), used to scale bars. */
export const MAX_BASE_STAT = 255

/**
 * Normalises what people type into a PokeAPI identifier:
 * `  Pikachu ` → `pikachu`, `#025` → `25`, `Mr. Mime` → `mr-mime`, `Flabébé` → `flabebe`.
 */
export function normalizeQuery(query: string): string {
  const cleaned = query
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/^#/, '')
  if (/^\d+$/.test(cleaned)) return String(Number(cleaned))
  return cleaned
    .replace(/[♀]/g, '-f')
    .replace(/[♂]/g, '-m')
    .replace(/[.'’:]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

/** Cleans PokeAPI flavour text (hard line breaks and form feeds). */
export const cleanFlavorText = (text: string) => text.replace(/[\n\f\r­]+/g, ' ').replace(/\s+/g, ' ').trim()
