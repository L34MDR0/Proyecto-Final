import { useState } from 'react';
import Topbar from '../../components/admin/Topbar.jsx';
import Panel from '../../components/admin/Panel.jsx';
import DemoBanner from '../../components/admin/DemoBanner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { CLIENTES_DEMO } from '../../data/demo.js';

const VACIO = { tipoDocumento: 'DNI', numeroDocumento: '', nombre: '', telefono: '', email: '', direccion: '' };

export default function Clientes() {
  const [q, setQ] = useState('');
  const clientes = useApi('/clientes', { q, limit: 50 }, CLIENTES_DEMO);
  const [form, setForm] = useState(VACIO);
  const [msg, setMsg] = useState('');
  const set = (c) => (e) => setForm({ ...form, [c]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/clientes', form);
      setForm(VACIO);
      setMsg('Cliente registrado.');
      clientes.reload();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <>
      <Topbar titulo="Clientes" subtitulo="Registro opcional de clientes frecuentes, talleres y negocios." />
      <DemoBanner show={clientes.demo} />
      <section className="grid-two">
        <Panel wide label="CLIENTES" titulo="Listado">
          <div className="toolbar">
            <input type="search" placeholder="Buscar por nombre o documento" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Documento</th><th>Nombre</th><th>Teléfono</th></tr></thead>
              <tbody>
                {(clientes.data || []).map((c) => (
                  <tr key={c.id}>
                    <td>{c.tipoDocumento} {c.numeroDocumento}</td>
                    <td><strong>{c.nombre}</strong></td>
                    <td>{c.telefono}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel label="NUEVO" titulo="Registrar cliente">
          <form className="form-grid" onSubmit={guardar}>
            <label>
              Tipo
              <select value={form.tipoDocumento} onChange={set('tipoDocumento')}>
                <option>DNI</option><option>RUC</option><option>CE</option>
              </select>
            </label>
            <label>N.º documento<input required value={form.numeroDocumento} onChange={set('numeroDocumento')} /></label>
            <label className="full">Nombre / razón social<input required value={form.nombre} onChange={set('nombre')} /></label>
            <label>Teléfono<input value={form.telefono} onChange={set('telefono')} /></label>
            <label>Correo<input type="email" value={form.email} onChange={set('email')} /></label>
            <label className="full">Dirección<input value={form.direccion} onChange={set('direccion')} /></label>
            {msg && <p className="form-msg full">{msg}</p>}
            <div className="form-actions full"><button className="btn-primary">Guardar</button></div>
          </form>
        </Panel>
      </section>
    </>
  );
}
