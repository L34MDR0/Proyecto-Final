import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Exige sesión; si se indican roles, además exige uno de ellos
export default function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/admin/login" replace />;
  if (roles && !roles.includes(user.rol)) return <Navigate to="/admin" replace />;
  return children;
}
