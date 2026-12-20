import { ApiError } from '../utils/ApiError.js';

// Valida req.body (o req.query) con un esquema Zod y reemplaza por los datos limpios
export const validate = (schema, origen = 'body') => (req, _res, next) => {
  const resultado = schema.safeParse(req[origen]);
  if (!resultado.success) {
    const details = {};
    for (const issue of resultado.error.issues) {
      const campo = issue.path.join('.') || origen;
      details[campo] ??= issue.message;
    }
    return next(ApiError.badRequest('Revisa los datos enviados', details));
  }
  if (origen === 'body') req.body = resultado.data;
  else req.validado = resultado.data;
  next();
};
