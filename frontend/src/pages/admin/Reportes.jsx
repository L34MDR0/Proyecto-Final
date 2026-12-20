import { useState } from 'react';
import Topbar from '../../components/admin/Topbar.jsx';
import Panel from '../../components/admin/Panel.jsx';
import DemoBanner from '../../components/admin/DemoBanner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { soles } from '../../config/negocio.js';

const hoy = new Date();
const iso = (d) => d.toISOString().slice(0, 10);

export default function Reportes() {
  const [desde, setDesde] = useState(iso(new Date(hoy.getFullYear(), hoy.getMonth(), 1)));
  const [hasta, setHasta] = useState(iso(hoy));

  const ventas = useApi('/reportes/ventas', { desde, hasta }, {
    cantidadVentas: 18, totalVendido: 18450, costoTotal: 14240, ganancia: 4210,
  });
  const top = useApi('/reportes/mas-vendidos', { desde, hasta, limit: 5 }, [
    { productoId: 5, nombre: 'Cadena de repuesto 20"', unidades: 34, total: 2890 },
    { productoId: 7, nombre: 'Aceite 2T 1L', unidades: 28, total: 1064 },
    { productoId: 1, nombre: 'Husqvarna 585', unidades: 2, total: 9198 },
  ]);
  const inv = useApi('/reportes/inventario', null, { valorCosto: 152300, valorVenta: 198750, productos: 248 });

  const v = ventas.data || {};
  const i = inv.data || {};

  return (
    <>
      <Topbar titulo="Reportes" subtitulo="Ventas, ganancias, productos más vendidos y valor del inventario." />
      <DemoBanner show={ventas.demo} />

      <div className="toolbar">
        <label>Desde <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></label>
        <label>Hasta <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></label>
      </div>

      <section className="grid-two lower-grid">
        <Panel label="VENTAS" titulo="Resumen del periodo">
          <div className="kpi-list">
            <div><span>Ventas registradas</span><strong>{v.cantidadVentas ?? 0}</strong></div>
            <div><span>Total vendido</span><strong>{soles(v.totalVendido ?? 0)}</strong></div>
            <div><span>Costo de lo vendido</span><strong>{soles(v.costoTotal ?? 0)}</strong></div>
            <div><span>Ganancia</span><strong>{soles(v.ganancia ?? 0)}</strong></div>
          </div>
        </Panel>

        <Panel label="INVENTARIO" titulo="Valor del inventario">
          <div className="kpi-list">
            <div><span>Productos activos</span><strong>{i.productos ?? 0}</strong></div>
            <div><span>Valor a costo</span><strong>{soles(i.valorCosto ?? 0)}</strong></div>
            <div><span>Valor a precio de venta</span><strong>{soles(i.valorVenta ?? 0)}</strong></div>
          </div>
        </Panel>
      </section>

      <Panel label="ROTACIÓN" titulo="Productos más vendidos">
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Producto</th><th>Unidades</th><th>Total vendido</th></tr></thead>
            <tbody>
              {(top.data || []).map((p, idx) => (
                <tr key={p.productoId}>
                  <td>{idx + 1}</td><td><strong>{p.nombre}</strong></td><td>{p.unidades}</td><td>{soles(p.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
