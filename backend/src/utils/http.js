import { Prisma } from '@prisma/client';

// Envuelve controladores async para que los errores lleguen al errorHandler
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Convierte Decimal de Prisma a Number para que el frontend reciba números
export function limpiar(valor) {
  if (valor instanceof Prisma.Decimal) return valor.toNumber();
  if (valor instanceof Date || valor === null || typeof valor !== 'object') return valor;
  if (Array.isArray(valor)) return valor.map(limpiar);
  return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, limpiar(v)]));
}

// Respuesta estándar exitosa: { ok: true, data, meta? }
export function ok(res, data, meta, status = 200) {
  return res.status(status).json({ ok: true, data: limpiar(data), ...(meta ? { meta } : {}) });
}

// Lee ?page y ?limit con valores seguros
export function paginacion(query, maxLimit = 100) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number(query.limit) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

export const metaPaginacion = (total, { page, limit }) => ({
  total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)),
});
