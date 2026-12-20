import { useState } from 'react';
import Topbar from '../../components/admin/Topbar.jsx';
import Panel from '../../components/admin/Panel.jsx';
import DemoBanner from '../../components/admin/DemoBanner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { PRODUCTOS_DEMO } from '../../data/demo.js';

const TIPOS = { ENTRADA: 'Entrada (compra)', AJUSTE: 'Ajuste de inventario' };

export default function Inventario() {
  const alertas = useApi('/inventario/alertas', null, PRODUCTOS_DEMO.filter((p) => p.stock <= p.stockMinimo));
  const movimientos = useApi('/inventario/movimientos', { limit: 20 }, []);
  const productos = useApi('/productos', { limit: 200 }, PRODUCTOS_DEMO);
  const [form, setForm] = useState({ productoId: '', tipo: 'ENTRADA', cantidad: 1, motivo: '' });
  const [msg, setMsg] = useState('');

  const registrar = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/inventario/movimientos', {
        ...form, productoId: Number(form.productoId), cantidad: Number(form.cantidad),
      });
      setMsg('Movimiento registrado.');
      setForm({ ...form, cantidad: 1, motivo: '' });
      alertas.reload();
      movimientos.reload();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <>
      <Topbar titulo="Inventario" subtitulo="Entradas, ajustes y alertas de stock mínimo." />
      <DemoBanner show={alertas.demo} />

      <section className="grid-two">
        <Panel label="MOVIMIENTOS" titulo="Registrar entrada o ajuste">
          <form className="form-grid" onSubmit={registrar}>
            <label className="full">
              Producto
              <select required value={form.productoId} onChange={(e) => setForm({ ...form, productoId: e.target.value })}>
                <option value="">Seleccionar…</option>
                {(productos.data || []).map((p) => (
                  <option key={p.id} value={p.id}>{p.sku} · {p.nombre} (stock {p.stock})</option>
                ))}
              </select>
            </label>
            <label>
              Tipo
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
                {Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label>
              {form.tipo === 'AJUSTE' ? 'Cantidad (+ / −)' : 'Cantidad'}
              <input type="number" required value={form.cantidad}
                onChange={(e) => setForm({ ...form, cantidad: e.target.value })} />
            </label>
            <label className="full">
              Motivo
              <input value={form.motivo} placeholder="Compra a proveedor, conteo físico…"
                onChange={(e) => setForm({ ...form, motivo: e.target.value })} />
            </label>
            {msg && <p className="form-msg full">{msg}</p>}
            <div className="form-actions full"><button className="btn-primary">Registrar movimiento</button></div>
          </form>
        </Panel>

        <Panel label="ALERTAS" titulo="Productos bajo el stock mínimo">
          <div className="inventory-list">
            {(alertas.data || []).map((p) => (
              <div className="inventory-item" key={p.id}>
                <div>
                  <strong>{p.nombre}</strong>
                  <span>Stock actual: {p.stock} · mínimo: {p.stockMinimo}</span>
                </div>
                <b>Reponer</b>
              </div>
            ))}
          </div>
        </Panel>
      </section>

      <Panel label="HISTORIAL" titulo="Últimos movimientos">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Stock</th><th>Motivo</th></tr></thead>
            <tbody>
              {(movimientos.data || []).map((m) => (
                <tr key={m.id}>
                  <td>{new Date(m.fecha).toLocaleString('es-PE')}</td>
                  <td>{m.producto?.nombre}</td>
                  <td>{m.tipo}</td>
                  <td>{m.cantidad}</td>
                  <td>{m.stockAnterior} → {m.stockNuevo}</td>
                  <td>{m.motivo}</td>
                </tr>
              ))}
              {movimientos.data?.length === 0 && (
                <tr><td colSpan={6}>Sin movimientos registrados.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
