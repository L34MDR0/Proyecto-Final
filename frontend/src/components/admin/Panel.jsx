// Tarjeta blanca reutilizable del panel (equivale a <article class="panel"> del prototipo)
export default function Panel({ label, titulo, accion, children, wide, compact = true, id }) {
  return (
    <article id={id} className={`panel${wide ? ' panel-wide' : ''}`}>
      <div className={`panel-head${compact ? ' compact' : ''}`}>
        <div>
          {label && <span className="section-label">{label}</span>}
          <h3>{titulo}</h3>
        </div>
        {accion}
      </div>
      {children}
    </article>
  );
}
