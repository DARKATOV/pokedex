import { Logo } from './components/Logo.tsx'
import { Search } from './components/Search.tsx'
import { useHashRoute } from './hooks/useHashRoute.ts'

export default function App() {
  const route = useHashRoute()

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Logo />
          <Search />
        </div>
      </header>
      <main id="main" className="wrap">
        <p className="muted">Ruta actual: {route.name}</p>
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
