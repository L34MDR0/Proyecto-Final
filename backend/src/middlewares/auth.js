import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

// Exige un token JWT válido en el header Authorization: Bearer <token>
export function verificarToken(req, _res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');
  if (tipo !== 'Bearer' || !token) return next(ApiError.unauthorized());
  try {
    req.usuario = jwt.verify(token, env.jwtSecret); // { id, nombre, rol }
    next();
  } catch {
    next(new ApiError(401, 'TOKEN_INVALIDO', 'La sesión expiró o el token no es válido'));
  }
}

// Restringe la ruta a ciertos roles: permitirRoles('ADMIN', 'ALMACEN')
export const permitirRoles = (...roles) => (req, _res, next) =>
  roles.includes(req.usuario?.rol) ? next() : next(ApiError.forbidden());
