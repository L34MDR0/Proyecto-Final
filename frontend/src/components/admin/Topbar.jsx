import { useAuth } from '../../context/AuthContext.jsx';

export default function Topbar({ titulo, subtitulo, eyebrow = 'MOTORCENTRO PICHARI · SISTEMA DE GESTIÓN' }) {
  const { user, logout } = useAuth();
  const iniciales = (user?.nombre || 'AD').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{titulo}</h2>
        {subtitulo && <p className="subtitle">{subtitulo}</p>}
      </div>
      <div className="profile">
        <div className="profile-avatar">{iniciales}</div>
        <div>
          <strong>{user?.nombre}</strong>
          <span>{user?.rol}</span>
        </div>
        <button className="btn-ghost" onClick={logout} title="Cerrar sesión">Salir</button>
      </div>
    </header>
  );
}
