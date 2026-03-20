import { NavLink } from 'react-router-dom'
import './Header.css'

const navItems = [
  { label: 'Inicio', to: '/' },
  { label: 'Productos', to: '/productos' },
]

function Header() {
  return (
    <header className="site-header">
      <NavLink className="site-logo" to="/" aria-label="Ecoinver home">
        <img src="/logo.png" alt="Ecoinver" />
      </NavLink>

      <nav className="site-nav" aria-label="Primary">
        {navItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            className={({ isActive }) => (isActive ? 'is-active' : undefined)}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="site-tools">
        <button className="site-tool site-language" type="button" aria-label="Cambiar idioma">
          <span className="flag flag-es" aria-hidden="true"></span>
          <span className="flag flag-en" aria-hidden="true"></span>
          <span className="site-language-caret" aria-hidden="true">▾</span>
        </button>
        <button className="site-tool site-search" type="button" aria-label="Buscar">
          <svg
            aria-hidden="true"
            className="site-search-icon"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16L20 20" />
          </svg>
        </button>
      </div>
    </header>
  )
}

export default Header
