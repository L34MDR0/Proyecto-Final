import { useSearchParams } from 'react-router-dom';
import ProductCard from '../../components/public/ProductCard.jsx';
import SectionHeader from '../../components/public/SectionHeader.jsx';
import { useApi } from '../../hooks/useApi.js';
import { CATEGORIAS_DEMO, PRODUCTOS_DEMO } from '../../data/demo.js';

// Filtro local usado solo en modo demostración
const filtrarDemo = ({ q = '', categoria = '' }) =>
  PRODUCTOS_DEMO.filter((p) => {
    const texto = `${p.sku} ${p.nombre} ${p.marca} ${p.modelo}`.toLowerCase();
    return texto.includes(q.toLowerCase()) && (!categoria || p.categoria.slug === categoria);
  });

export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const categoria = params.get('categoria') || '';
  const page = Number(params.get('page') || 1);

  const categorias = useApi('/catalogo/categorias', null, CATEGORIAS_DEMO);
  const productos = useApi('/catalogo/productos', { q, categoria, page, limit: 12 }, filtrarDemo);

  const actualizar = (campo, valor) => {
    const nuevo = new URLSearchParams(params);
    valor ? nuevo.set(campo, valor) : nuevo.delete(campo);
    if (campo !== 'page') nuevo.delete('page');
    setParams(nuevo);
  };

  const totalPaginas = productos.meta?.totalPages || 1;

  return (
    <section className="section products-section catalog-page">
      <div className="container">
        <SectionHeader
          label="Catálogo"
          title="Todos los productos"
          text="Busca por código, nombre, marca o modelo y filtra por categoría."
        />

        <form className="catalog-filters" onSubmit={(e) => e.preventDefault()} role="search">
          <input
            type="search"
            placeholder="Buscar: generador, Redbo, MIG-135…"
            defaultValue={q}
            onChange={(e) => actualizar('q', e.target.value)}
            aria-label="Buscar productos"
          />
          <select value={categoria} onChange={(e) => actualizar('categoria', e.target.value)} aria-label="Categoría">
            <option value="">Todas las categorías</option>
            {(categorias.data || []).map((c) => (
              <option key={c.id} value={c.slug}>{c.nombre}</option>
            ))}
          </select>
        </form>

        {productos.loading && <p className="state-msg">Cargando productos…</p>}
        {productos.error && <p className="state-msg error">{productos.error.message}</p>}
        {!productos.loading && productos.data?.length === 0 && (
          <p className="state-msg">No se encontraron productos con esos filtros.</p>
        )}

        <div className="products-grid">
          {(productos.data || []).map((p) => <ProductCard key={p.id} producto={p} />)}
        </div>

        {totalPaginas > 1 && (
          <div className="pagination">
            <button disabled={page <= 1} onClick={() => actualizar('page', page - 1)}>← Anterior</button>
            <span>Página {page} de {totalPaginas}</span>
            <button disabled={page >= totalPaginas} onClick={() => actualizar('page', page + 1)}>Siguiente →</button>
          </div>
        )}
      </div>
    </section>
  );
}
