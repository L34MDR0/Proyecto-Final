// Cliente HTTP único para hablar con el backend (Node + Express)
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body, params } = {}) {
  const url = new URL(BASE_URL + path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
  }

  const token = localStorage.getItem('mcp_token');
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  // Formato estándar de la API: { ok, data, meta } o { ok: false, error: { code, message, details } }
  const json = await res.json().catch(() => null);

  // Sesión vencida o token inválido: se cierra la sesión y se vuelve al login
  if (res.status === 401 && token && path !== '/auth/login') {
    localStorage.removeItem('mcp_token');
    localStorage.removeItem('mcp_user');
    window.location.assign('/admin/login');
  }

  if (!res.ok || !json?.ok) {
    const err = json?.error || {};
    throw new ApiError(res.status, err.code || 'ERROR', err.message || 'No se pudo conectar con el servidor', err.details);
  }
  return json;
}

export const api = {
  get: (path, params) => request(path, { params }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  del: (path) => request(path, { method: 'DELETE' }),
};
