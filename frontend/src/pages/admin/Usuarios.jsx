import { useState } from 'react';
import Topbar from '../../components/admin/Topbar.jsx';
import Panel from '../../components/admin/Panel.jsx';
import DemoBanner from '../../components/admin/DemoBanner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../services/api.js';

const VACIO = { nombre: '', email: '', rol: 'VENDEDOR', password: '' };
const ROLES = {
  ADMIN: 'Administrador: acceso total',
  VENDEDOR: 'Vendedor: ventas y clientes',
  ALMACEN: 'Almacén: productos e inventario',
};
const DEMO = [{ id: 1, nombre: 'Administrador', email: 'admin@motorcentro.pe', rol: 'ADMIN', activo: true }];

export default function Usuarios() {
  const { user } = useAuth();
  const usuarios = useApi('/usuarios', null, DEMO);
  const [form, setForm] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [msg, setMsg] = useState('');
  const set = (c) => (e) => setForm({ ...form, [c]: e.target.value });

  const registrar = async (e) => {
    e.preventDefault();
    setMsg('');
    setErrores({});
    try {
      await api.post('/usuarios', form);
      setForm(VACIO);
      setMsg('Usuario registrado. Ya puede iniciar sesión.');
      usuarios.reload();
    } catch (err) {
      if (err.details) setErrores(err.details);
      setMsg(err.message);
    }
  };

  const cambiarEstado = async (u) => {
    if (!window.confirm(`¿${u.activo ? 'Desactivar' : 'Activar'} a ${u.nombre}?`)) return;
    try {
      await api.put(`/usuarios/${u.id}`, { activo: !u.activo });
      usuarios.reload();
    } catch (err) {
      window.alert(err.message);
    }
  };

  const campo = (name, label, props = {}) => (
    <label className={`full${errores[name] ? ' has-error' : ''}`}>
      {label}
      <input value={form[name]} onChange={set(name)} {...props} />
      {errores[name] && <small>{errores[name]}</small>}
    </label>
  );

  return (
    <>
      <Topbar titulo="Usuarios" subtitulo="Registro de las personas que usan el panel y su rol." />
      <DemoBanner show={usuarios.demo} />
      {usuarios.error && <p className="form-msg">{usuarios.error.message}</p>}
      <section className="grid-two">
        <Panel wide label="ACCESOS" titulo="Usuarios del sistema">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
              <tbody>
                {(usuarios.data || []).map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.nombre}</strong></td>
                    <td>{u.email}</td>
                    <td>{u.rol}</td>
                    <td>
                      <span className={`badge ${u.activo ? 'ok' : 'danger'}`}>{u.activo ? 'Activo' : 'Inactivo'}</span>
                    </td>
                    <td>
                      {u.id !== user?.id && !usuarios.demo && (
                        <button onClick={() => cambiarEstado(u)}>{u.activo ? 'Desactivar' : 'Activar'}</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel label="REGISTRO" titulo="Nuevo usuario">
          <form className="form-grid" onSubmit={registrar} noValidate>
            {campo('nombre', 'Nombre completo *')}
            {campo('email', 'Correo *', { type: 'email', autoComplete: 'off' })}
            <label className={`full${errores.rol ? ' has-error' : ''}`}>
              Rol *
              <select value={form.rol} onChange={set('rol')}>
                {Object.entries(ROLES).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
              {errores.rol && <small>{errores.rol}</small>}
            </label>
            {campo('password', 'Contraseña * (mín. 8 caracteres, letras y números)', { type: 'password', autoComplete: 'new-password' })}
            {msg && <p className="form-msg full">{msg}</p>}
            <div className="form-actions full"><button className="btn-primary">Registrar usuario</button></div>
          </form>
        </Panel>
      </section>
    </>
  );
}
