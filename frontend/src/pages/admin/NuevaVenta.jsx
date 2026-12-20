import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../../components/admin/Topbar.jsx';
import Panel from '../../components/admin/Panel.jsx';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { CLIENTES_DEMO, PRODUCTOS_DEMO } from '../../data/demo.js';
import { soles } from '../../config/negocio.js';

const METODOS = ['EFECTIVO', 'YAPE', 'PLIN', 'TRANSFERENCIA', 'TARJETA'];

export default function NuevaVenta() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const productos = useApi('/productos', { q: busqueda, limit: 8 }, () =>
    PRODUCTOS_DEMO.filter((p) => `${p.sku} ${p.nombre}`.toLowerCase().includes(busqueda.toLowerCase())));
  const clientes = useApi('/clientes', { limit: 100 }, CLIENTES_DEMO);

  const [items, setItems] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [metodoPago, setMetodoPago] = useState('EFECTIVO');
  const [descuento, setDescuento] = useState(0);
  const [error, setError] = useState('');

  const agregar = (p) => {
    if (p.precioVenta == null) return setError(`"${p.nombre}" no tiene precio registrado.`);
    setError('');
    setItems((prev) => {
      const existe = prev.find((i) => i.productoId === p.id);
      if (existe) return prev.map((i) => (i.productoId === p.id ? { ...i, cantidad: i.cantidad + 1 } : i));
      return [...prev, { productoId: p.id, nombre: p.nombre, precio: Number(p.precioVenta), stock: p.stock, cantidad: 1 }];
    });
  };

  const cambiarCantidad = (id, cantidad) =>
    setItems((prev) => prev.map((i) => (i.productoId === id ? { ...i, cantidad: Math.max(1, Number(cantidad)) } : i)));

  const subtotal = useMemo(() => items.reduce((s, i) => s + i.precio * i.cantidad, 0), [items]);
  const total = Math.max(0, subtotal - Number(descuento || 0));

  const guardar = async () => {
    setError('');
    try {
      await api.post('/ventas', {
        clienteId: clienteId ? Number(clienteId) : null,
        metodoPago,
        descuento: Number(descuento || 0),
        items: items.map(({ productoId, cantidad }) => ({ productoId, cantidad })),
      });
      navigate('/admin/ventas');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Topbar titulo="Nueva venta" subtitulo="Busca el producto, agrega cantidades y confirma." />
      <section className="grid-two sale-grid">
        <Panel label="PASO 1" titulo="Buscar producto">
          <div className="toolbar">
            <input type="search" placeholder="Código, nombre, marca o modelo" value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)} autoFocus />
          </div>
          <div className="inventory-list">
            {(productos.data || []).map((p) => (
              <div className="inventory-item" key={p.id}>
                <div>
                  <strong>{p.nombre}</strong>
                  <span>{p.sku} · stock {p.stock} · {soles(p.precioVenta)}</span>
                </div>
                <button className="btn-small" disabled={p.stock <= 0} onClick={() => agregar(p)}>Agregar</button>
              </div>
            ))}
          </div>
        </Panel>

        <Panel label="PASO 2" titulo="Detalle de la venta">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Producto</th><th>Cant.</th><th>P. unit.</th><th>Subtotal</th><th></th></tr></thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.productoId}>
                    <td>{i.nombre}{i.cantidad > i.stock && <small className="text-danger">Supera el stock ({i.stock})</small>}</td>
                    <td><input className="qty" type="number" min={1} value={i.cantidad}
                      onChange={(e) => cambiarCantidad(i.productoId, e.target.value)} /></td>
                    <td>{soles(i.precio)}</td>
                    <td>{soles(i.precio * i.cantidad)}</td>
                    <td className="row-actions">
                      <button onClick={() => setItems(items.filter((x) => x.productoId !== i.productoId))}>Quitar</button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && <tr><td colSpan={5}>Aún no hay productos.</td></tr>}
              </tbody>
            </table>
          </div>

          <div className="form-grid">
            <label>
              Cliente
              <select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
                <option value="">Cliente varios</option>
                {(clientes.data || []).map((c) => <option key={c.id} value={c.id}>{c.nombre} ({c.numeroDocumento})</option>)}
              </select>
            </label>
            <label>
              Método de pago
              <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
                {METODOS.map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <label>
              Descuento (S/)
              <input type="number" min={0} step="0.01" value={descuento} onChange={(e) => setDescuento(e.target.value)} />
            </label>
            <div className="sale-total">
              <span>Total</span>
              <strong>{soles(total)}</strong>
            </div>
            {error && <p className="form-error full" role="alert">{error}</p>}
            <div className="form-actions full">
              <button className="btn-primary" disabled={items.length === 0} onClick={guardar}>Confirmar venta</button>
            </div>
          </div>
        </Panel>
      </section>
    </>
  );
}
