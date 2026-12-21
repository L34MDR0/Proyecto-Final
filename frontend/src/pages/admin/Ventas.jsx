import { Link } from 'react-router-dom';
import Topbar from '../../components/admin/Topbar.jsx';
import Panel from '../../components/admin/Panel.jsx';
import DemoBanner from '../../components/admin/DemoBanner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../services/api.js';
import { VENTAS_DEMO } from '../../data/demo.js';
import { soles } from '../../config/negocio.js';

export default function Ventas() {
  const { user } = useAuth();
  const ventas = useApi('/ventas', { limit: 50 }, VENTAS_DEMO);
  // Solo el administrador puede anular (la API también lo exige)
  const puedeAnular = user?.rol === 'ADMIN' && !ventas.demo;

  const anular = async (v) => {
    const motivo = window.prompt(`Motivo de anulación de ${v.codigo}:`);
    if (!motivo) return;
    try {
      await api.patch(`/ventas/${v.id}/anular`, { motivo });
      ventas.reload();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <Topbar titulo="Ventas" subtitulo="Cada venta descuenta stock automáticamente; al anularla, las unidades se reponen." />
      <DemoBanner show={ventas.demo} />
      {ventas.error && <p className="form-msg">{ventas.error.message}</p>}
      <Panel compact={false} label="VENTAS" titulo="Ventas registradas"
        accion={<Link to="/admin/ventas/nueva" className="btn-primary">+ Nueva venta</Link>}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Código</th><th>Fecha</th><th>Cliente</th><th>Pago</th><th>Total</th><th className="row-actions">Estado</th></tr></thead>
            <tbody>
              {(ventas.data || []).map((v) => (
                <tr key={v.id}>
                  <td><strong>{v.codigo}</strong></td>
                  <td>{new Date(v.fecha).toLocaleString('es-PE')}</td>
                  <td>{v.cliente?.nombre || 'Cliente varios'}</td>
                  <td>{v.metodoPago}</td>
                  <td>{soles(v.total)}</td>
                  <td className="row-actions">
                    <span className={`badge ${v.estado === 'ANULADA' ? 'danger' : 'ok'}`}>{v.estado}</span>
                    {puedeAnular && v.estado === 'REGISTRADA' && <button className="btn-anular" onClick={() => anular(v)}>Anular</button>}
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
