export function Logo() {
  return (
    <a className="logo" href="#/" aria-label="Pokédex, inicio">
      <svg viewBox="0 0 64 64" aria-hidden="true" width="36" height="36">
        <circle cx="32" cy="32" r="29" fill="#fff" stroke="currentColor" strokeWidth="4" />
        <path d="M3 32a29 29 0 0 1 58 0z" fill="var(--red)" stroke="currentColor" strokeWidth="4" />
        <circle cx="32" cy="32" r="9" fill="#fff" stroke="currentColor" strokeWidth="4" />
      </svg>
      <span>
        <b>Pokédex</b>
        <small>por Ato</small>
      </span>
    </a>
  )
}
