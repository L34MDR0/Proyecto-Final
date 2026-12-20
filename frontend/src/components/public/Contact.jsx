import { NEGOCIO, waLink } from '../../config/negocio.js';

export default function Contact() {
  return (
    <section className="contact" id="contacto">
      <div className="container">
        <div className="contact-box">
          <div className="contact-content">
            <span className="contact-label">¿Buscas algún producto?</span>
            <h2>Escríbenos directamente</h2>
            <p>Consulta precios, modelos, stock y disponibilidad.</p>
          </div>
          <div className="contact-buttons">
            {NEGOCIO.whatsapp.map((w, i) => (
              <a key={w.numero} href={waLink('', i)} className="contact-number" target="_blank" rel="noopener">
                <span>WhatsApp</span>
                <strong>{w.texto}</strong>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
