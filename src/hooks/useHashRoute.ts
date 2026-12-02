import { useSyncExternalStore } from 'react'

export type Route =
  | { name: 'explore'; type: string | null }
  | { name: 'pokemon'; id: string }
  | { name: 'not-found' }

/** Parses `#/`, `#/tipo/fire` and `#/pokemon/25` into a route. */
export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '')
  if (path === '') return { name: 'explore', type: null }
  const [section, value] = path.split('/')
  if (section === 'tipo' && value) return { name: 'explore', type: decodeURIComponent(value) }
  if (section === 'pokemon' && value) return { name: 'pokemon', id: decodeURIComponent(value) }
  return { name: 'not-found' }
}

export const hrefFor = {
  explore: (type?: string | null) => (type ? `#/tipo/${type}` : '#/'),
  pokemon: (id: number | string) => `#/pokemon/${id}`,
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Current route, updated on every `hashchange`. */
export function useHashRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return parseHash(hash)
}
