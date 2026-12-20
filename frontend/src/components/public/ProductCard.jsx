import { Link } from 'react-router-dom';
import { soles, waLink } from '../../config/negocio.js';
import Img from '../Img.jsx';

export default function ProductCard({ producto }) {
  const p = producto;
  const sinStock = p.stock !== undefined && p.stock <= 0;
  return (
    <article className="product-card">
      <div className="product-image">
        {p.destacado && !sinStock && <span className="product-badge">Destacado</span>}
        {!p.destacado && !sinStock && <span className="product-badge secondary">Disponible</span>}
        {sinStock && <span className="product-badge agotado">Agotado</span>}
        <Link to={`/producto/${p.id}`}>
          <Img src={p.imagenUrl} alt={p.nombre} />
        </Link>
      </div>

      <div className="product-info">
        <span className="product-category">{p.categoria?.nombre}</span>
        <h3><Link to={`/producto/${p.id}`}>{p.nombre}</Link></h3>
        <p className="product-description">{p.descripcion?.split(/\n\s*\nIdeal para:/)[0]}</p>

        {p.caracteristicas?.length > 0 && (
          <ul className="product-features">
            {p.caracteristicas.slice(0, 3).map((c) => <li key={c}>{c}</li>)}
          </ul>
        )}

        <div className="product-footer">
          <div className="price">
            <small>Precio</small>
            <strong className={p.precioVenta == null ? 'consult-price' : undefined}>
              {soles(p.precioVenta)}
            </strong>
          </div>
          <a
            href={waLink(`Hola, deseo consultar por ${p.nombre} (código ${p.sku}).`, 1)}
            className="product-whatsapp" target="_blank" rel="noopener"
          >
            Consultar
          </a>
        </div>
      </div>
    </article>
  );
}
