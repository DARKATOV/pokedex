import { describe, expect, it } from 'vitest'

import { hrefFor, parseHash } from './useHashRoute.ts'

describe('parseHash', () => {
  it.each([
    ['', { name: 'explore', type: null }],
    ['#/', { name: 'explore', type: null }],
    ['#/tipo/fire', { name: 'explore', type: 'fire' }],
    ['#/pokemon/25', { name: 'pokemon', id: '25' }],
    ['#/pokemon/mr-mime/', { name: 'pokemon', id: 'mr-mime' }],
    ['#/pokemon/', { name: 'not-found' }],
    ['#/whatever', { name: 'not-found' }],
  ])('%j', (hash, route) => {
    expect(parseHash(hash)).toEqual(route)
  })

  it('round-trips the links it builds', () => {
    expect(parseHash(hrefFor.pokemon(133))).toEqual({ name: 'pokemon', id: '133' })
    expect(parseHash(hrefFor.explore('water'))).toEqual({ name: 'explore', type: 'water' })
  })
})
