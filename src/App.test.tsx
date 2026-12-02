import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import App from './App.tsx'
import { mockPokeApi } from './test/mockPokeApi.ts'

/** React 19: components that suspend must be rendered inside an awaited act(). */
const renderApp = () => act(async () => void render(<App />))

const go = (hash: string) =>
  act(async () => {
    window.location.hash = hash
  })

describe('App', () => {
  it('lists Pokémon 24 at a time', async () => {
    mockPokeApi()
    const user = userEvent.setup()
    await renderApp()
    expect(await screen.findByRole('heading', { name: 'Todos los Pokémon' })).toBeInTheDocument()
    expect(screen.getByText('1025 Pokémon · busca por nombre o número, o filtra por tipo')).toBeInTheDocument()
    const grid = screen.getAllByRole('list')[0]!
    expect(within(grid).getAllByRole('link')).toHaveLength(24)
    expect(within(grid).getByText('Bulbasaur')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cargar más' }))
    expect(within(grid).getAllByRole('link')).toHaveLength(48)
    expect(screen.getByText('Pikachu')).toBeInTheDocument()
  })

  it('filters by type', async () => {
    mockPokeApi()
    await renderApp()
    await go('#/tipo/electric')
    expect(await screen.findByRole('heading', { name: 'Pokémon de tipo Eléctrico' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Eléctrico' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('Pikachu')).toBeInTheDocument()
    expect(screen.queryByText('Bulbasaur')).not.toBeInTheDocument()
  })

  it('searches with the keyboard and opens the Pokémon page', async () => {
    mockPokeApi()
    const user = userEvent.setup()
    await renderApp()
    const search = await screen.findByRole('combobox', { name: 'Buscar Pokémon por nombre o número' })
    await user.type(search, 'pikach')
    expect(screen.getByRole('option', { name: /Pikachu/ })).toBeInTheDocument()
    await user.keyboard('{ArrowDown}')
    expect(search).toHaveAttribute('aria-activedescendant')
    await user.keyboard('{Enter}')

    expect(window.location.hash).toBe('#/pokemon/25')
    expect(await screen.findByRole('heading', { level: 1, name: 'Pikachu' })).toBeInTheDocument()
    expect(screen.getByText('Pokémon Ratón')).toBeInTheDocument()
    expect(screen.getByText('0,4 m')).toBeInTheDocument()
    expect(screen.getByText('6 kg')).toBeInTheDocument()
    expect(await screen.findByText('Electricidad Estática')).toBeInTheDocument()
    expect(screen.getByText('(oculta)')).toBeInTheDocument()
    expect(screen.getByText('320')).toBeInTheDocument()
    expect(await screen.findByText('Usar Piedra Trueno')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Pichu/ })).toBeInTheDocument()
    expect(document.title).toBe('Pikachu #0025 · Pokédex')
  })

  it('shows every branch of an evolution chain', async () => {
    mockPokeApi()
    await renderApp()
    await go('#/pokemon/133')
    expect(await screen.findByRole('heading', { level: 1, name: 'Eevee' })).toBeInTheDocument()
    for (const name of ['Vaporeon', 'Jolteon', 'Flareon', 'Espeon', 'Umbreon', 'Leafeon', 'Glaceon', 'Sylveon']) {
      expect(await screen.findByText(name)).toBeInTheDocument()
    }
    expect(screen.getByRole('link', { name: /Eevee/ })).toHaveAttribute('aria-current', 'page')
  })

  it('toggles the shiny artwork', async () => {
    mockPokeApi()
    const user = userEvent.setup()
    await renderApp()
    await go('#/pokemon/25')
    const toggle = await screen.findByRole('button', { name: /Variocolor/ })
    expect(screen.getByRole('img', { name: 'Pikachu' })).toHaveAttribute('src', expect.stringMatching(/artwork\/25\.png$/))
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: 'Pikachu variocolor' })).toHaveAttribute('src', expect.stringMatching(/shiny\/25\.png$/))
  })

  it('explains when a Pokémon does not exist', async () => {
    mockPokeApi()
    await renderApp()
    await go('#/pokemon/missingno')
    expect(await screen.findByRole('heading', { name: 'Pokémon no encontrado' })).toBeInTheDocument()
    expect(screen.getByText('No existe ningún Pokémon «missingno».')).toBeInTheDocument()
  })

  it('recovers from a network error', async () => {
    mockPokeApi({ offline: ['pokemon/25'] })
    await renderApp()
    await go('#/pokemon/25')
    expect(await screen.findByRole('heading', { name: 'Algo ha fallado' })).toBeInTheDocument()
    mockPokeApi()
    const retry = screen.getByRole('button', { name: 'Reintentar' })
    await act(async () => retry.click())
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'Pikachu' })).toBeInTheDocument())
  })
})
