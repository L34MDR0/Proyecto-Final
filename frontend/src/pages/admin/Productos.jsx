import { useState } from 'react';
import { Link } from 'react-router-dom';
import Topbar from '../../components/admin/Topbar.jsx';
import Panel from '../../components/admin/Panel.jsx';
import StockBadge from '../../components/admin/StockBadge.jsx';
import DemoBanner from '../../components/admin/DemoBanner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { CATEGORIAS_DEMO, PRODUCTOS_DEMO } from '../../data/demo.js';
import { soles } from '../../config/negocio.js';

export default function Productos() {
  const [q, setQ] = useState('');
  const [categoria, setCategoria] = useState('');
  const [stockBajo, setStockBajo] = useState(false);

  const categorias = useApi('/categorias', null, CATEGORIAS_DEMO);
  const productos = useApi(
    '/productos',
    { q, categoria, stockBajo: stockBajo || undefined, limit: 50 },
    () => PRODUCTOS_DEMO.filter((p) =>
      `${p.sku} ${p.nombre} ${p.marca} ${p.modelo}`.toLowerCase().includes(q.toLowerCase()) &&
      (!categoria || p.categoria.slug === categoria) &&
      (!stockBajo || p.stock <= p.stockMinimo))
  );

  const desactivar = async (p) => {
    if (!window.confirm(`¿Desactivar "${p.nombre}"? Dejará de mostrarse en el catálogo.`)) return;
    try {
      await api.del(`/productos/${p.id}`);
      productos.reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <Topbar titulo="Productos" subtitulo="Registro de productos con código, marca, modelo, costo, precio y stock." />
      <DemoBanner show={productos.demo} />

      <Panel compact={false} label="CATÁLOGO INTERNO" titulo="Listado de productos"
        accion={<Link to="/admin/productos/nuevo" className="btn-primary">+ Nuevo producto</Link>}>
        <div className="toolbar">
          <input type="search" placeholder="Buscar por código, nombre, marca o modelo" value={q}
            onChange={(e) => setQ(e.target.value)} />
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas las categorías</option>
            {(categorias.data || []).map((c) => <option key={c.id} value={c.slug}>{c.nombre}</option>)}
          </select>
          <label className="check">
            <input type="checkbox" checked={stockBajo} onChange={(e) => setStockBajo(e.target.checked)} /> Solo stock bajo
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Producto</th><th>Marca / modelo</th><th>Categoría</th><th>Costo</th><th>Precio</th><th>Stock</th><th className="row-actions">Estado</th></tr>
            </thead>
            <tbody>
              {(productos.data || []).map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.nombre}</strong><small>SKU: {p.sku}</small></td>
                  <td>{p.marca} {p.modelo}</td>
                  <td>{p.categoria?.nombre}</td>
                  <td>{soles(p.costo)}</td>
                  <td>{soles(p.precioVenta)}</td>
                  <td>{p.stock}</td>
                  <td className="row-actions">
                    <StockBadge stock={p.stock} stockMinimo={p.stockMinimo} />
                    <Link to={`/admin/productos/${p.id}/editar`}>Editar</Link>
                    <button onClick={() => desactivar(p)}>Desactivar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
