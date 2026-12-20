export default function StatCard({ icono, titulo, valor, detalle, alerta }) {
  return (
    <article className={`stat-card${alerta ? ' alert-card' : ''}`}>
      <div className="stat-icon">{icono}</div>
      <div>
        <span>{titulo}</span>
        <strong>{valor}</strong>
        <small>{detalle}</small>
      </div>
    </article>
  );
}
