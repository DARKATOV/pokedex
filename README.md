<h1 align="center">Pokédex</h1>

<p align="center">
  Browse, search and filter every Pokémon, built with React 19, TypeScript 7 and Vite 8 on top of <a href="https://pokeapi.co">PokeAPI</a>.<br>
  <a href="https://darkatov.github.io/pokedex/"><strong>Live demo »</strong></a>
</p>

<p align="center">
  <a href="https://github.com/DARKATOV/pokedex/actions/workflows/ci.yml"><img src="https://github.com/DARKATOV/pokedex/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=fff" alt="TypeScript 7">
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=fff" alt="Vite 8">
  <img src="https://img.shields.io/badge/tests-Vitest%20%2B%20Testing%20Library-6E9F18?logo=vitest&logoColor=fff" alt="Vitest">
</p>

<p align="center">
  <img src="docs/screenshots/explorer.webp" width="820" alt="Explorer with the type filter and the grid of Pokémon">
</p>

| Pokémon page | Search | Branching evolutions |
|:---:|:---:|:---:|
| <img src="docs/screenshots/pokemon-page.webp" width="420" alt="Pikachu with stats, abilities and description"> | <img src="docs/screenshots/mobile-search.webp" width="200" alt="Search suggestions on a phone"> | <img src="docs/screenshots/mobile-evolutions.webp" width="200" alt="Eevee and its eight evolutions"> |

## Features

- **All 1,025 species** with official artwork, paginated 24 at a time, and a filter for the 18 types.
- **Instant search** by name or number (`pika`, `25`, `#0025`, `Mr. Mime`, `Flabébé`) as an accessible combobox with sprites and keyboard navigation.
- **Full Pokémon page**: Spanish name, genus and description; height and weight in metres and kilograms; generation; legendary and mythical tags; abilities in Spanish with the hidden one marked; base stats with bars and total; shiny artwork and the Pokémon's cry.
- **Evolution chains** with branches (Eevee's eight evolutions) and their requirements: level, friendship, stones, trades, day or night.
- **Shareable URLs** (`#/pokemon/25`, `#/tipo/fire`), previous, next and random navigation.
- **Resilient**: loading states with Suspense, a clear page for unknown Pokémon and retry after network errors.
- **Accessible and responsive** from 320 px: skip link, focus styles, `aria-current`, reduced motion.

## Architecture

```text
src/
├── api/
│   ├── pokeapi.ts       Types for the PokeAPI responses in use
│   ├── models.ts        App models (metric units, ordered types and abilities)
│   └── client.ts        Fetch + promise cache, errors, Spanish texts, evolutions
├── components/          Explorer, PokemonCard, PokemonDetail, Search, StatBars,
│                        EvolutionChain, TypeFilter, ErrorBoundary, ErrorView…
├── hooks/useHashRoute.ts  Hash router on useSyncExternalStore
├── lib/                 Formatting, query normalisation, search ranking, type colours
└── test/                Fake PokeAPI built from real responses
```

Data flows through **React 19's `use()`**: the client returns the same promise for the same resource (shared by concurrent calls and evicted on failure), components read it with `use()`, `<Suspense>` shows loading states and error boundaries turn `NotFoundError` and `NetworkError` into friendly pages with a retry button. There is no global state library and no data-fetching dependency.

## Getting started

```bash
npm install
npm run dev
```

## Quality

```bash
npm run lint         # oxlint (correctness, suspicious, React, jsx-a11y)
npm run typecheck    # TypeScript 7, strict + noUncheckedIndexedAccess
npm test             # 44 Vitest tests with Testing Library
npm run build
```

The tests run against real PokeAPI responses (trimmed copies from [PokeAPI/api-data](https://github.com/PokeAPI/api-data)) served by a fake `fetch`, so they are fast and work offline. CI runs everything on every pull request and publishes `dist/` to GitHub Pages from `master`.

## History

First built in 2021 with plain JavaScript while learning to consume APIs: one search box, a hardcoded maximum of 1118, raw units and no error handling. Rewritten in 2026 with React 19, TypeScript 7 and a test suite.

Pokémon data and images from [PokeAPI](https://pokeapi.co/). Pokémon and Pokémon character names are trademarks of Nintendo, Game Freak and The Pokémon Company; this is a non-commercial portfolio project.

---

Made by **Ato Pérez** · [atoperez.dev](https://atoperez.dev) · [Ato Labs](https://atolabsofficial.com)
