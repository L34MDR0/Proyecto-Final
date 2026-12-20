const BENEFICIOS = [
  ['✓', 'Productos seleccionados', 'Equipos y herramientas para distintos tipos de trabajo.'],
  ['☎', 'Atención directa', 'Consulta disponibilidad y precios directamente por WhatsApp.'],
  ['📍', 'Atención en La Pampa', 'Encuéntranos en Km 109, Madre de Dios.'],
];

export default function Benefits() {
  return (
    <section className="benefits">
      <div className="container benefits-grid">
        {BENEFICIOS.map(([icono, titulo, texto]) => (
          <article className="benefit-card" key={titulo}>
            <div className="benefit-icon">{icono}</div>
            <div>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
