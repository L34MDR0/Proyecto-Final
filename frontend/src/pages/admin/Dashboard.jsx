import { Link } from 'react-router-dom';
import Topbar from '../../components/admin/Topbar.jsx';
import StatCard from '../../components/admin/StatCard.jsx';
import Panel from '../../components/admin/Panel.jsx';
import StockBadge from '../../components/admin/StockBadge.jsx';
import DemoBanner from '../../components/admin/DemoBanner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { PRODUCTOS_DEMO, RESUMEN_DEMO } from '../../data/demo.js';
import { soles } from '../../config/negocio.js';

export default function Dashboard() {
  const resumen = useApi('/reportes/resumen', null, RESUMEN_DEMO);
  const recientes = useApi('/productos', { limit: 5, orden: 'recientes' }, PRODUCTOS_DEMO.slice(0, 5));
  const alertas = useApi('/inventario/alertas', null, PRODUCTOS_DEMO.filter((p) => p.stock <= p.stockMinimo));
  const r = resumen.data || {};

  return (
    <>
      <Topbar titulo="Panel de gestión comercial e inventario" subtitulo="Resumen general del negocio." />
      <DemoBanner show={resumen.demo} />

      <section className="stats-grid">
        <StatCard icono="▣" titulo="Productos registrados" valor={r.productosRegistrados ?? '—'} detalle="Catálogo general" />
        <StatCard icono="✓" titulo="Stock disponible" valor={r.unidadesEnStock?.toLocaleString('es-PE') ?? '—'} detalle="Unidades registradas" />
        <StatCard icono="!" titulo="Stock bajo" valor={r.productosStockBajo ?? '—'} detalle="Requieren reposición" alerta />
        <StatCard icono="S/" titulo="Ventas del mes" valor={soles(r.ventasMes ?? 0)} detalle={`Ganancia: ${soles(r.gananciaMes ?? 0)}`} />
      </section>

      <section className="grid-two">
        <Panel wide compact={false} label="PRODUCTOS" titulo="Productos recientes"
          accion={<Link to="/admin/productos/nuevo" className="btn-primary">+ Nuevo producto</Link>}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Producto</th><th>Marca / modelo</th><th>Categoría</th><th>Stock</th><th>Precio</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {(recientes.data || []).map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.nombre}</strong><small>SKU: {p.sku}</small></td>
                    <td>{p.marca} {p.modelo}</td>
                    <td>{p.categoria?.nombre}</td>
                    <td>{p.stock}</td>
                    <td>{soles(p.precioVenta)}</td>
                    <td><StockBadge stock={p.stock} stockMinimo={p.stockMinimo} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel label="INVENTARIO" titulo="Alertas de stock">
          <div className="inventory-list">
            {(alertas.data || []).slice(0, 4).map((p) => (
              <div className="inventory-item" key={p.id}>
                <div>
                  <strong>{p.nombre}</strong>
                  <span>Stock actual: {p.stock} · mínimo: {p.stockMinimo}</span>
                </div>
                <b>Reponer</b>
              </div>
            ))}
            {alertas.data?.length === 0 && <p className="state-msg">Sin alertas de stock.</p>}
          </div>
          <Link to="/admin/inventario" className="text-link">Ver inventario completo →</Link>
        </Panel>
      </section>
    </>
  );
}
