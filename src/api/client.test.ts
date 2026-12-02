import { describe, expect, it } from 'vitest'

import { mockPokeApi } from '../test/mockPokeApi.ts'
import {
  describeEvolution,
  getEvolutionStages,
  getPokemon,
  getSpecies,
  getSpeciesIndex,
  getTypeMembers,
  idFromUrl,
  NetworkError,
  NotFoundError,
} from './client.ts'
import type { EvolutionDetail } from './pokeapi.ts'

describe('getPokemon', () => {
  it('maps the response to app units and order', async () => {
    mockPokeApi()
    const pikachu = await getPokemon(25)
    expect(pikachu).toMatchObject({
      id: 25,
      name: 'pikachu',
      height: 0.4,
      weight: 6,
      types: ['electric'],
      abilities: [
        { name: 'static', hidden: false },
        { name: 'lightning-rod', hidden: true },
      ],
      speciesId: 25,
    })
    expect(pikachu.stats.map((s) => s.value)).toEqual([35, 55, 40, 50, 50, 90])
    expect(pikachu.artwork).toMatch(/official-artwork\/25\.png$/)
    expect(pikachu.shiny).toMatch(/official-artwork\/shiny\/25\.png$/)
    expect(pikachu.cry).toMatch(/\.ogg$/)
  })

  it('normalises names before requesting them', async () => {
    const fetchMock = mockPokeApi()
    expect((await getPokemon('  Pikachu ')).id).toBe(25)
    expect(fetchMock).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon/pikachu')
  })

  it('requests each resource once', async () => {
    const fetchMock = mockPokeApi()
    const [a, b] = await Promise.all([getPokemon(25), getPokemon('25')])
    expect(a).toBe(b)
    await getPokemon(25)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('throws NotFoundError for unknown Pokémon', async () => {
    mockPokeApi()
    await expect(getPokemon('missingno')).rejects.toBeInstanceOf(NotFoundError)
    await expect(getPokemon('   ')).rejects.toBeInstanceOf(NotFoundError)
  })

  it('throws NetworkError when offline and retries afterwards', async () => {
    mockPokeApi({ offline: ['pokemon/25'] })
    await expect(getPokemon(25)).rejects.toBeInstanceOf(NetworkError)
    mockPokeApi()
    expect((await getPokemon(25)).name).toBe('pikachu')
  })
})

describe('getSpecies', () => {
  it('prefers Spanish texts', async () => {
    mockPokeApi()
    const species = await getSpecies(25)
    expect(species).toMatchObject({
      displayName: 'Pikachu',
      genus: 'Pokémon Ratón',
      generation: 1,
      isLegendary: false,
      isMythical: false,
    })
    expect(species.description).toMatch(/mejillas/)
    expect(species.description).not.toMatch(/\n/)
  })
})

describe('getSpeciesIndex', () => {
  it('lists every species by number', async () => {
    mockPokeApi()
    const index = await getSpeciesIndex()
    expect(index).toHaveLength(1025)
    expect(index[0]).toEqual({ id: 1, name: 'bulbasaur' })
    expect(index.at(-1)?.id).toBe(1025)
  })
})

describe('getTypeMembers', () => {
  it('keeps main species only, sorted', async () => {
    mockPokeApi()
    const ids = await getTypeMembers('electric', 1025)
    expect(ids).toContain(25)
    expect(ids.every((id) => id <= 1025)).toBe(true)
    expect(ids).toEqual([...ids].sort((a, b) => a - b))
  })
})

describe('evolutions', () => {
  it('flattens a linear chain with requirements', async () => {
    mockPokeApi()
    const stages = await getEvolutionStages('https://pokeapi.co/api/v2/evolution-chain/10/')
    expect(stages).toEqual([
      [{ id: 172, name: 'pichu', condition: null }],
      [{ id: 25, name: 'pikachu', condition: 'Amistad' }],
      [{ id: 26, name: 'raichu', condition: 'Usar Piedra Trueno' }],
    ])
  })

  it('keeps branches in the same stage', async () => {
    mockPokeApi()
    const stages = await getEvolutionStages('https://pokeapi.co/api/v2/evolution-chain/67/')
    expect(stages).toHaveLength(2)
    expect(stages[1]?.map((n) => n.name)).toEqual(
      expect.arrayContaining(['vaporeon', 'jolteon', 'flareon', 'espeon', 'umbreon', 'leafeon', 'glaceon', 'sylveon']),
    )
  })

  it('describes requirements in Spanish', () => {
    const base: EvolutionDetail = {
      trigger: { name: 'level-up', url: '' },
      min_level: null,
      min_happiness: null,
      item: null,
      held_item: null,
      known_move: null,
      time_of_day: '',
    }
    expect(describeEvolution(undefined)).toBeNull()
    expect(describeEvolution({ ...base, min_level: 16 })).toBe('Nivel 16')
    expect(describeEvolution({ ...base, min_happiness: 160, time_of_day: 'night' })).toBe('Amistad de noche')
    expect(describeEvolution({ ...base, trigger: { name: 'trade', url: '' } })).toBe('Intercambio')
    expect(describeEvolution({ ...base, trigger: { name: 'use-item', url: '' }, item: { name: 'moon-stone', url: '' } })).toBe(
      'Usar Piedra Lunar',
    )
    expect(describeEvolution({ ...base, trigger: { name: 'shed', url: '' } })).toBe('Condición especial')
  })
})

describe('idFromUrl', () => {
  it('reads ids from absolute and relative URLs', () => {
    expect(idFromUrl('https://pokeapi.co/api/v2/pokemon-species/25/')).toBe(25)
    expect(idFromUrl('/api/v2/pokemon/1025')).toBe(1025)
    expect(() => idFromUrl('https://pokeapi.co/api/v2/pokemon/')).toThrow()
  })
})
