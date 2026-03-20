import { Link, NavLink } from 'react-router-dom'
import './Footer.css'

const footerNav = [
  { label: 'Inicio', to: '/' },
  { label: 'Productos', to: '/productos' },
]

const legalLinks = [
  { label: 'Aviso legal', href: '#' },
  { label: 'Politica de privacidad', href: '#' },
  { label: 'Politica de cookies', href: '#' },
  { label: 'Accesibilidad', href: '#' },
]

const socialLinks = [
  { label: 'Instagram', href: '#', short: 'Ig' },
  { label: 'Facebook', href: '#', short: 'Fb' },
  { label: 'LinkedIn', href: '#', short: 'In' },
]

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="site-footer-shell">
        <div className="site-footer-top">
          <div className="site-footer-brand">
            <Link className="site-footer-logo" to="/" aria-label="Ecoinver">
              <img src="/logo.png" alt="Ecoinver" />
            </Link>
            <p className="site-footer-copy">
              Cooperativa hortofruticola en La Mojonera, Almeria, enfocada en producto
              fresco, origen y servicio para clientes profesionales.
            </p>
          </div>

          <div className="site-footer-column">
            <strong>Navegacion</strong>
            <nav className="site-footer-links" aria-label="Footer">
              {footerNav.map((item) => (
                <NavLink key={item.label} to={item.to}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="site-footer-column">
            <strong>Informacion</strong>
            <div className="site-footer-links">
              <span>La Mojonera, Almeria</span>
              <span>Cooperativa hortofruticola</span>
              <span>Consultas comerciales y profesionales</span>
            </div>
          </div>

          <div className="site-footer-column">
            <strong>Legal</strong>
            <div className="site-footer-links">
              {legalLinks.map((item) => (
                <a key={item.label} href={item.href}>
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="site-footer-bottom">
          <p className="site-footer-note">
            © {year} Ecoinver. Todos los derechos reservados.
          </p>

          <div className="site-footer-socials" aria-label="Redes sociales">
            {socialLinks.map((item) => (
              <a key={item.label} href={item.href} aria-label={item.label} title={item.label}>
                <span>{item.short}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
