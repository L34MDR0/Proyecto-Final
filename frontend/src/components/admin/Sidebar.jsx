import { NavLink } from 'react-router-dom';

const MENU = [
  ['/admin', '▦', 'Dashboard', true],
  ['/admin/productos', '◫', 'Productos'],
  ['/admin/inventario', '▤', 'Inventario'],
  ['/admin/ventas', 'S/', 'Ventas'],
  ['/admin/clientes', '◎', 'Clientes'],
  ['/admin/reportes', '▥', 'Reportes'],
];

export default function Sidebar({ demo }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">MP</div>
        <div>
          <h1>Motorcentro<br />Pichari</h1>
          <p>Gestión comercial</p>
        </div>
      </div>

      <nav className="menu" aria-label="Navegación del panel">
        {MENU.map(([to, icono, label, end]) => (
          <NavLink key={to} to={to} end={end}>
            {icono} <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-card">
        <span className="status-dot"></span>
        <div>
          <strong>{demo ? 'Modo demostración' : 'Sistema activo'}</strong>
          <small>{demo ? 'Datos de ejemplo' : 'Conectado a la API'}</small>
        </div>
      </div>
    </aside>
  );
}
