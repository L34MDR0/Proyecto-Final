import { Outlet } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Estructura base del panel: sidebar fija + área de contenido
export default function AdminLayout() {
  const { user } = useAuth();
  return (
    <div className="admin">
      <div className="app-shell">
        <Sidebar demo={user?.demo} />
        <main className="content">
          <Outlet />
          <footer>
            <strong>Motorcentro Pichari</strong> · La Pampa – Km 109, Madre de Dios · Sistema de gestión comercial e inventario
          </footer>
        </main>
      </div>
    </div>
  );
}
