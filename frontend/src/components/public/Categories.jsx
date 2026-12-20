import { Link } from 'react-router-dom';
import SectionHeader from './SectionHeader.jsx';
import Img from '../Img.jsx';

export default function Categories({ categorias = [] }) {
  return (
    <section className="section categories" id="categorias">
      <div className="container">
        <SectionHeader
          label="Nuestras categorías"
          title="Encuentra lo que necesitas"
          text="Explora nuestros principales equipos, herramientas y repuestos."
        />
        <div className="categories-grid">
          {categorias.map((c) => (
            <Link key={c.id} to={`/catalogo?categoria=${c.slug}`} className="category-card">
              <div className="category-image">
                <Img src={c.imagenUrl} alt={c.nombre} />
              </div>
              <div className="category-content">
                <h3>{c.nombre}</h3>
                <span>Ver productos →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
