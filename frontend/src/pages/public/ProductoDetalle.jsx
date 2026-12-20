import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApi } from '../../hooks/useApi.js';
import { PRODUCTOS_DEMO } from '../../data/demo.js';
import { soles, waLink } from '../../config/negocio.js';
import Img from '../../components/Img.jsx';

export default function ProductoDetalle() {
  const { id } = useParams();
  const { data: p, loading, error } = useApi(
    `/catalogo/productos/${id}`,
    null,
    () => PRODUCTOS_DEMO.find((x) => String(x.id) === id) || null
  );
  const [foto, setFoto] = useState(0);
  useEffect(() => setFoto(0), [id]);

  if (loading) return <p className="container state-msg">Cargando…</p>;
  if (error || !p) {
    return (
      <div className="container state-msg">
        Producto no encontrado. <Link to="/catalogo">Volver al catálogo</Link>
      </div>
    );
  }

  const fotos = p.imagenes?.length ? p.imagenes : [p.imagenUrl];
  const [descripcion, ideal] = (p.descripcion || '').split(/\n\s*\nIdeal para:\s*/);

  return (
    <section className="section product-detail">
      <div className="container product-detail-grid">
        <div className="product-detail-gallery">
          <div className="product-detail-image">
            <Img key={fotos[foto]} src={fotos[foto]} alt={p.nombre} />
          </div>
          {fotos.length > 1 && (
            <div className="product-thumbs">
              {fotos.map((src, i) => (
                <button
                  key={src} type="button" className={i === foto ? 'active' : ''}
                  onClick={() => setFoto(i)} aria-label={`Ver foto ${i + 1} de ${fotos.length}`}
                >
                  <Img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="product-detail-info">
          <Link to="/catalogo" className="back-link">← Volver al catálogo</Link>
          <span className="product-category">{p.categoria?.nombre}</span>
          <h1>{p.nombre}</h1>
          <p className="detail-meta">
            Código: <b>{p.sku}</b> · Marca: <b>{p.marca}</b>
            {p.modelo && <> · Modelo: <b>{p.modelo}</b></>}
          </p>
          <p>{descripcion}</p>
          {ideal && <p className="detail-ideal"><b>Ideal para:</b> {ideal}</p>}
          {p.caracteristicas?.length > 0 && (
            <ul className="product-features">
              {p.caracteristicas.map((c) => <li key={c}>{c}</li>)}
            </ul>
          )}
          <div className="detail-buy">
            <div className="price">
              <small>Precio</small>
              <strong>{soles(p.precioVenta)}</strong>
            </div>
            <span className={`stock-pill ${p.stock > 0 ? 'ok' : 'no'}`}>
              {p.stock > 0 ? 'Disponible en tienda' : 'Sin stock por ahora'}
            </span>
          </div>
          <a
            href={waLink(`Hola, deseo consultar por ${p.nombre} (código ${p.sku}).`, 1)}
            className="btn btn-whatsapp" target="_blank" rel="noopener"
          >
            Consultar por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
