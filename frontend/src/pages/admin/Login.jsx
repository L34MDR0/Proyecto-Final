import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Login() {
  const { user, login, loginDemo } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (user) return <Navigate to="/admin" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await login(form.email, form.password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="admin">
      <div className="login-page">
        <form className="login-card" onSubmit={onSubmit}>
          <div className="brand">
            <div className="brand-mark">MP</div>
            <div>
              <h1>Motorcentro Pichari</h1>
              <p>Gestión comercial e inventario</p>
            </div>
          </div>

          <label>
            Correo
            <input type="email" required autoComplete="username" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label>
            Contraseña
            <input type="password" required autoComplete="current-password" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="btn-primary" disabled={enviando}>
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </button>
          <button type="button" className="btn-ghost"
            onClick={() => { loginDemo(); navigate('/admin'); }}>
            Entrar en modo demostración
          </button>
        </form>
      </div>
    </div>
  );
}
