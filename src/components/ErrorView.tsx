import { NotFoundError } from '../api/client.ts'
import { hrefFor } from '../hooks/useHashRoute.ts'

export function ErrorView({ error, retry }: { error: Error; retry?: () => void }) {
  const notFound = error instanceof NotFoundError
  return (
    <section className="message" role="alert">
      <svg viewBox="0 0 64 64" aria-hidden="true" width="72" height="72">
        <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="4" />
        <path d="M3 32h58" stroke="currentColor" strokeWidth="4" />
        <circle cx="32" cy="32" r="9" fill="var(--ink)" stroke="currentColor" strokeWidth="4" />
      </svg>
      <h1>{notFound ? 'Pokémon no encontrado' : 'Algo ha fallado'}</h1>
      <p className="muted">{error.message}</p>
      <p className="message-actions">
        {!notFound && retry && (
          <button type="button" className="btn" onClick={retry}>
            Reintentar
          </button>
        )}
        <a className="btn btn-ghost" href={hrefFor.explore()}>
          Ver todos los Pokémon
        </a>
      </p>
    </section>
  )
}
