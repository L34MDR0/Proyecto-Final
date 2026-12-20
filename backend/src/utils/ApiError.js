// Error controlado de la API: lleva código HTTP, código interno y detalles opcionales
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message, details) { return new ApiError(400, 'VALIDATION_ERROR', message, details); }
  static unauthorized(message = 'Debes iniciar sesión') { return new ApiError(401, 'UNAUTHORIZED', message); }
  static forbidden(message = 'No tienes permiso para esta acción') { return new ApiError(403, 'FORBIDDEN', message); }
  static notFound(recurso = 'Recurso') { return new ApiError(404, 'NOT_FOUND', `${recurso} no encontrado`); }
  static conflict(code, message, details) { return new ApiError(409, code, message, details); }
}
