import { Link } from 'react-router-dom';
import { NEGOCIO, waLink } from '../../config/negocio.js';

export default function Footer() {
  return (
    <>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <div className="footer-logo">MOTOR CENTRO <span>PICHARI</span></div>
            <p>Maquinaria, herramientas y repuestos para trabajos agrícolas, forestales y profesionales.</p>
          </div>
          <div>
            <h4>Navegación</h4>
            <Link to="/#inicio">Inicio</Link>
            <Link to="/#categorias">Categorías</Link>
            <Link to="/catalogo">Productos</Link>
            <Link to="/#nosotros">Nosotros</Link>
          </div>
          <div>
            <h4>Contacto</h4>
            <p>{NEGOCIO.direccion}</p>
            <p>{NEGOCIO.region}</p>
            {NEGOCIO.whatsapp.map((w) => <p key={w.numero}>{w.texto}</p>)}
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <p>© {new Date().getFullYear()} Motor Centro Pichari. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>

      <a
        href={waLink('Hola Motor Centro Pichari, deseo realizar una consulta.', 1)}
        className="floating-whatsapp" target="_blank" rel="noopener"
        aria-label="WhatsApp Motor Centro Pichari"
      >
        ☎
      </a>
    </>
  );
}
