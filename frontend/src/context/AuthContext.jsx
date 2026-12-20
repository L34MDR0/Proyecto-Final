import { createContext, useContext, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('mcp_user');
    return raw ? JSON.parse(raw) : null;
  });

  const guardar = (token, usuario) => {
    if (token) localStorage.setItem('mcp_token', token);
    localStorage.setItem('mcp_user', JSON.stringify(usuario));
    setUser(usuario);
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    guardar(res.data.token, res.data.usuario);
  };

  // Acceso de demostración cuando el backend aún no está levantado
  const loginDemo = () => guardar(null, { nombre: 'Administrador', rol: 'ADMIN', demo: true });

  const logout = () => {
    localStorage.removeItem('mcp_token');
    localStorage.removeItem('mcp_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, loginDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
