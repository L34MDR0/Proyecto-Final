import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

import Home from './pages/public/Home.jsx';
import Catalogo from './pages/public/Catalogo.jsx';
import ProductoDetalle from './pages/public/ProductoDetalle.jsx';

import Login from './pages/admin/Login.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import Productos from './pages/admin/Productos.jsx';
import ProductoForm from './pages/admin/ProductoForm.jsx';
import Inventario from './pages/admin/Inventario.jsx';
import Ventas from './pages/admin/Ventas.jsx';
import NuevaVenta from './pages/admin/NuevaVenta.jsx';
import Clientes from './pages/admin/Clientes.jsx';
import Reportes from './pages/admin/Reportes.jsx';
import Usuarios from './pages/admin/Usuarios.jsx';

export default function App() {
  return (
    <Routes>
      {/* Módulo público (catálogo) */}
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="catalogo" element={<Catalogo />} />
        <Route path="producto/:id" element={<ProductoDetalle />} />
      </Route>

      {/* Módulo administrador */}
      <Route path="admin/login" element={<Login />} />
      <Route
        path="admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="productos" element={<Productos />} />
        <Route path="productos/nuevo" element={<ProductoForm />} />
        <Route path="productos/:id/editar" element={<ProductoForm />} />
        <Route path="inventario" element={<Inventario />} />
        <Route path="ventas" element={<Ventas />} />
        <Route path="ventas/nueva" element={<NuevaVenta />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="reportes" element={<ProtectedRoute roles={['ADMIN']}><Reportes /></ProtectedRoute>} />
        <Route path="usuarios" element={<ProtectedRoute roles={['ADMIN']}><Usuarios /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
