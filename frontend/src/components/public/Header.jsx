import { useState } from 'react';
import { Link } from 'react-router-dom';
import { waLink } from '../../config/negocio.js';

const LINKS = [
  ['/#inicio', 'Inicio'],
  ['/#categorias', 'Categorías'],
  ['/catalogo', 'Productos'],
  ['/#nosotros', 'Nosotros'],
  ['/#contacto', 'Contacto'],
];

export default function Header() {
  // En pantallas pequeñas el menú se abre con el botón ☰
  const [abierto, setAbierto] = useState(false);

  return (
    <header className="header">
      <div className="container header-content">
        <Link to="/" className="logo">
          <div className="logo-icon">MCP</div>
          <div className="logo-text">
            <strong>MOTOR CENTRO</strong>
            <span>PICHARI</span>
          </div>
        </Link>

        <button
          className="menu-toggle"
          aria-label="Abrir menú"
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
        >
          {abierto ? '✕' : '☰'}
        </button>

        <nav className={`nav${abierto ? ' nav-open' : ''}`} aria-label="Navegación principal">
          {LINKS.map(([to, label]) => (
            <Link key={to} to={to} onClick={() => setAbierto(false)}>{label}</Link>
          ))}
        </nav>

        <a href={waLink()} className="btn btn-whatsapp header-whatsapp" target="_blank" rel="noopener">
          WhatsApp
        </a>
      </div>
    </header>
  );
}
