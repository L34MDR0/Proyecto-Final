import { Link } from 'react-router-dom';
import SectionHeader from './SectionHeader.jsx';
import ProductCard from './ProductCard.jsx';

export default function FeaturedProducts({ productos = [] }) {
  return (
    <section className="section products-section" id="productos">
      <div className="container">
        <SectionHeader
          label="Catálogo"
          title="Productos destacados"
          text="Consulta modelos, características, precios y disponibilidad."
        />
        <div className="products-grid">
          {productos.map((p) => <ProductCard key={p.id} producto={p} />)}
        </div>
        <div className="products-more">
          <Link to="/catalogo" className="btn btn-primary">Ver todo el catálogo</Link>
        </div>
      </div>
    </section>
  );
}
