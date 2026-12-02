import { Suspense, use, useId, useMemo, useState, type FormEvent, type KeyboardEvent } from 'react'

import { getSpeciesIndex } from '../api/client.ts'
import type { PokemonSummary } from '../api/models.ts'
import { hrefFor } from '../hooks/useHashRoute.ts'
import { formatName, formatNumber, normalizeQuery } from '../lib/format.ts'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { findMatches } from '../lib/search.ts'

const spriteUrl = (id: number) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`

/** Search box; the combobox becomes interactive once the species list arrives. */
export function Search() {
  return (
    <ErrorBoundary resetKey={null} fallback={() => <SearchField placeholder="Búsqueda no disponible" />}>
      <Suspense fallback={<SearchField placeholder="Cargando Pokédex…" />}>
        <SearchCombobox />
      </Suspense>
    </ErrorBoundary>
  )
}

function SearchField({ placeholder }: { placeholder: string }) {
  return (
    <form className="search" role="search">
      <label htmlFor="search-input" className="sr">
        Buscar Pokémon por nombre o número
      </label>
      <input id="search-input" type="search" placeholder={placeholder} disabled />
    </form>
  )
}

/** Accessible combobox that searches every Pokémon by name or number. */
function SearchCombobox() {
  const index = use(getSpeciesIndex())
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const listId = useId()
  const matches = useMemo(() => findMatches(index, query), [index, query])
  const showList = open && query.trim() !== ''

  const go = (target: PokemonSummary | string) => {
    window.location.hash = hrefFor.pokemon(typeof target === 'string' ? target : target.id)
    setQuery('')
    setOpen(false)
    setActive(-1)
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const chosen = matches[active] ?? matches[0]
    if (chosen) go(chosen)
    else if (normalizeQuery(query) !== '') go(normalizeQuery(query))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!showList || matches.length === 0) {
      if (event.key === 'Escape') setOpen(false)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((i) => (i + 1) % matches.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((i) => (i <= 0 ? matches.length - 1 : i - 1))
    } else if (event.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    }
  }

  return (
    <form className="search" role="search" onSubmit={onSubmit} autoComplete="off">
      <label htmlFor="search-input" className="sr">
        Buscar Pokémon por nombre o número
      </label>
      <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.3 4.3-1.4 1.4-4.3-4.3A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z" />
      </svg>
      <input
        id="search-input"
        type="search"
        placeholder="Pikachu, 25, Lucario…"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        value={query}
        spellCheck={false}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label="Sugerencias" className="suggestions" hidden={!showList}>
        {/* WAI-ARIA combobox: the input handles the keyboard through aria-activedescendant. */}
        {/* oxlint-disable jsx-a11y/click-events-have-key-events */}
        {matches.map((p, i) => (
          <li
            key={p.id}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => go(p)}
          >
            <img src={spriteUrl(p.id)} alt="" width="40" height="40" loading="lazy" />
            <span className="muted">{formatNumber(p.id)}</span>
            <span>{formatName(p.name)}</span>
          </li>
        ))}
        {/* oxlint-enable jsx-a11y/click-events-have-key-events */}
        {matches.length === 0 && <li className="empty">Sin coincidencias. Pulsa Intro para buscar igualmente.</li>}
      </ul>
    </form>
  )
}
