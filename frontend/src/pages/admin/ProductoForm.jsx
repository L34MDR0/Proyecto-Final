import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Topbar from '../../components/admin/Topbar.jsx';
import Panel from '../../components/admin/Panel.jsx';
import { useApi } from '../../hooks/useApi.js';
import { api } from '../../services/api.js';
import { CATEGORIAS_DEMO } from '../../data/demo.js';

const VACIO = {
  sku: '', nombre: '', marca: '', modelo: '', descripcion: '', caracteristicas: '',
  costo: '', precioVenta: '', stock: 0, stockMinimo: 5, ubicacion: '', imagenUrl: '',
  categoriaId: '', proveedorId: '', destacado: false,
};

export default function ProductoForm() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navigate = useNavigate();
  const categorias = useApi('/categorias', null, CATEGORIAS_DEMO);
  const proveedores = useApi('/proveedores', null, []);
  const [form, setForm] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    if (!editando) return;
    api.get(`/productos/${id}`)
      .then(({ data }) => setForm({
        ...VACIO, ...data,
        caracteristicas: (data.caracteristicas || []).join('\n'),
        precioVenta: data.precioVenta ?? '',
        proveedorId: data.proveedorId ?? '',
      }))
      .catch((err) => setMensaje(err.message));
  }, [id, editando]);

  const set = (campo) => (e) =>
    setForm({ ...form, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrores({});
    setMensaje('');
    const body = {
      ...form,
      caracteristicas: form.caracteristicas.split('\n').map((s) => s.trim()).filter(Boolean),
      costo: Number(form.costo),
      precioVenta: form.precioVenta === '' ? null : Number(form.precioVenta),
      stock: Number(form.stock),
      stockMinimo: Number(form.stockMinimo),
      categoriaId: Number(form.categoriaId),
      proveedorId: form.proveedorId ? Number(form.proveedorId) : null,
    };
    try {
      if (editando) await api.put(`/productos/${id}`, body);
      else await api.post('/productos', body);
      navigate('/admin/productos');
    } catch (err) {
      // Los errores de validación llegan como { campo: mensaje }
      if (err.details) setErrores(err.details);
      setMensaje(err.message);
    }
  };

  const campo = (name, label, props = {}) => (
    <label className={errores[name] ? 'has-error' : undefined}>
      {label}
      <input value={form[name]} onChange={set(name)} {...props} />
      {errores[name] && <small>{errores[name]}</small>}
    </label>
  );

  return (
    <>
      <Topbar titulo={editando ? 'Editar producto' : 'Nuevo producto'} subtitulo="Los campos marcados con * son obligatorios." />
      <Panel label="PRODUCTOS" titulo="Datos del producto">
        <form className="form-grid" onSubmit={onSubmit} noValidate>
          {campo('sku', 'Código / SKU *', { required: true, placeholder: 'MOT-585' })}
          {campo('nombre', 'Nombre *', { required: true })}
          {campo('marca', 'Marca *', { required: true })}
          {campo('modelo', 'Modelo')}
          <label className={errores.categoriaId ? 'has-error' : undefined}>
            Categoría *
            <select value={form.categoriaId} onChange={set('categoriaId')} required>
              <option value="">Seleccionar…</option>
              {(categorias.data || []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            {errores.categoriaId && <small>{errores.categoriaId}</small>}
          </label>
          <label>
            Proveedor
            <select value={form.proveedorId} onChange={set('proveedorId')}>
              <option value="">Sin proveedor</option>
              {(proveedores.data || []).map((p) => <option key={p.id} value={p.id}>{p.razonSocial}</option>)}
            </select>
          </label>
          {campo('costo', 'Costo (S/) *', { type: 'number', min: 0, step: '0.01', required: true })}
          {campo('precioVenta', 'Precio de venta (S/)', { type: 'number', min: 0, step: '0.01', placeholder: 'Vacío = precio a consultar' })}
          {campo('stock', 'Stock inicial', { type: 'number', min: 0, disabled: editando, title: editando ? 'El stock se modifica desde Inventario' : undefined })}
          {campo('stockMinimo', 'Stock mínimo', { type: 'number', min: 0 })}
          {campo('ubicacion', 'Ubicación en almacén', { placeholder: 'Estante A-2' })}
          {campo('imagenUrl', 'URL de la imagen', { placeholder: '/imagenes/productos/mi-producto/1.jpg' })}
          <label className="full">
            Descripción
            <textarea rows={3} value={form.descripcion} onChange={set('descripcion')} />
          </label>
          <label className="full">
            Características (una por línea)
            <textarea rows={3} value={form.caracteristicas} onChange={set('caracteristicas')} />
          </label>
          <label className="check full">
            <input type="checkbox" checked={form.destacado} onChange={set('destacado')} /> Mostrar como destacado en la página principal
          </label>

          {mensaje && <p className="form-error full" role="alert">{mensaje}</p>}

          <div className="form-actions full">
            <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>Cancelar</button>
            <button className="btn-primary">{editando ? 'Guardar cambios' : 'Registrar producto'}</button>
          </div>
        </form>
      </Panel>
    </>
  );
}
