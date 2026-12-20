import { Link } from 'react-router-dom';
import { NEGOCIO, waLink } from '../../config/negocio.js';
import Img from '../Img.jsx';

export default function Hero({ totalProductos }) {
  return (
    <section className="hero" id="inicio">
      <div className="container hero-grid">
        <div className="hero-content">
          <span className="hero-label">Equipos • Repuestos • Herramientas</span>
          <h1>
            Potencia y herramientas para <span>cada trabajo</span>
          </h1>
          <p>
            Encuentra motosierras, generadores, motoguadañas, herramientas, repuestos y equipos
            para trabajos agrícolas, forestales y profesionales.
          </p>

          <div className="hero-buttons">
            <Link to="/catalogo" className="btn btn-primary">Ver productos</Link>
            <a
              href={waLink('Hola Motor Centro Pichari, deseo consultar por un producto.')}
              className="btn btn-outline" target="_blank" rel="noopener"
            >
              Consultar por WhatsApp
            </a>
          </div>

          <div className="hero-stats">
            <div className="stat"><strong>+{totalProductos ?? 100}</strong><span>Productos</span></div>
            <div className="stat"><strong>{NEGOCIO.whatsapp.length}</strong><span>Números de atención</span></div>
            <div className="stat"><strong>Km 109</strong><span>La Pampa</span></div>
          </div>
        </div>

        <div className="hero-image">
          <div className="hero-image-box">
            <Img src="/imagenes/portada-motor-centro.png" alt="Productos Motor Centro Pichari" />
            <div className="hero-badge">
              <strong>Motor Centro Pichari</strong>
              <span>La Pampa - Km 109</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
