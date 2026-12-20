import { Prisma } from '@prisma/client';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, 'RUTA_NO_ENCONTRADA', `No existe ${req.method} ${req.originalUrl}`));
}

// Manejador central de errores: todas las respuestas de error tienen la misma forma
// { ok: false, error: { code, message, details? } }
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let error = err;

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const campos = [].concat(err.meta?.target || []);
      error = ApiError.conflict('DUPLICADO', `Ya existe un registro con ese ${campos.join(', ') || 'valor'}`,
        Object.fromEntries(campos.map((c) => [c, 'Valor ya registrado'])));
    } else if (err.code === 'P2025') {
      error = ApiError.notFound();
    } else if (err.code === 'P2003') {
      error = ApiError.badRequest('Referencia inválida: el registro relacionado no existe');
    }
  } else if (err.type === 'entity.parse.failed') {
    error = ApiError.badRequest('El cuerpo de la petición no es un JSON válido');
  }

  if (!(error instanceof ApiError)) {
    console.error(err);
    error = new ApiError(500, 'ERROR_INTERNO', 'Ocurrió un error inesperado en el servidor');
  }

  res.status(error.status).json({
    ok: false,
    error: {
      code: error.code,
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
      ...(!env.isProd && error.status === 500 ? { stack: err.stack } : {}),
    },
  });
}
