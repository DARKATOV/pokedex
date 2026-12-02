import { Suspense, useEffect } from 'react'

import { NotFoundError } from './api/client.ts'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { ErrorView } from './components/ErrorView.tsx'
import { Explorer } from './components/Explorer.tsx'
import { Loading } from './components/Loading.tsx'
import { Logo } from './components/Logo.tsx'
import { PokemonDetail } from './components/PokemonDetail.tsx'
import { Search } from './components/Search.tsx'
import { useHashRoute, type Route } from './hooks/useHashRoute.ts'
import { isTypeName } from './lib/types.ts'

const routeKey = (route: Route) =>
  route.name === 'pokemon' ? `pokemon:${route.id}` : route.name === 'explore' ? `explore:${route.type ?? ''}` : route.name

function Page({ route }: { route: Route }) {
  if (route.name === 'pokemon') return <PokemonDetail id={route.id} />
  if (route.name === 'explore' && (route.type === null || isTypeName(route.type))) {
    return <Explorer key={route.type ?? 'all'} type={route.type} />
  }
  return <ErrorView error={new NotFoundError(window.location.hash.replace(/^#\/?/, ''))} />
}

export default function App() {
  const route = useHashRoute()
  const key = routeKey(route)

  // Every navigation starts at the top of the page.
  useEffect(() => {
    const toTop = () => window.scrollTo({ top: 0 })
    window.addEventListener('hashchange', toTop)
    return () => window.removeEventListener('hashchange', toTop)
  }, [])

  return (
    <>
      <a className="skip" href="#main">
        Saltar al contenido
      </a>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Logo />
          <Search />
        </div>
      </header>
      <main id="main" className="wrap" tabIndex={-1}>
        <ErrorBoundary resetKey={key} fallback={(error, retry) => <ErrorView error={error} retry={retry} />}>
          <Suspense fallback={<Loading />}>
            <Page route={route} />
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="foot wrap">
        <p>
          Datos de <a href="https://pokeapi.co/">PokeAPI</a> · Pokémon y sus nombres son marcas de Nintendo, Game Freak y
          The Pokémon Company · Hecho por <a href="https://atoperez.dev">Ato Pérez</a> ·{' '}
          <a href="https://github.com/DARKATOV/pokedex">Código</a>
        </p>
      </footer>
    </>
  )
}
