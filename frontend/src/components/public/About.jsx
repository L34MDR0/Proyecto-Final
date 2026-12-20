import { waLink } from '../../config/negocio.js';
import Img from '../Img.jsx';

const PUNTOS = ['Motosierras', 'Generadores', 'Motoguadañas', 'Herramientas', 'Repuestos', 'Accesorios'];

export default function About() {
  return (
    <section className="section about" id="nosotros">
      <div className="container about-grid">
        <div className="about-image">
          <Img src="/imagenes/local-motor-centro.jpg" alt="Local de Motor Centro Pichari" />
        </div>
        <div className="about-content">
          <span className="section-label">Motor Centro Pichari</span>
          <h2>Equipos para trabajar con confianza</h2>
          <p>
            Somos una tienda dedicada a la venta de maquinaria, herramientas, accesorios y repuestos
            para trabajos agrícolas, forestales y profesionales.
          </p>
          <p>
            Atendemos consultas sobre productos, disponibilidad y precios mediante nuestros canales de WhatsApp.
          </p>
          <div className="about-points">
            {PUNTOS.map((p) => (
              <div key={p}><span>✓</span>{p}</div>
            ))}
          </div>
          <a href={waLink('', 1)} className="btn btn-primary" target="_blank" rel="noopener">
            Contactar ahora
          </a>
        </div>
      </div>
    </section>
  );
}
