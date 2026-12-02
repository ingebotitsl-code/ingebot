/**
 * Error de aplicación con código HTTP y código de error de negocio.
 * Se usa en toda la app en vez de lanzar errores genéricos, para que
 * el errorHandler centralizado pueda dar una respuesta JSON consistente.
 */
class AppError extends Error {
  /**
   * @param {string} message - mensaje legible para el cliente
   * @param {number} statusCode - código HTTP (400, 401, 403, 404, 409, 422, 500, 502...)
   * @param {string} code - código de error de negocio, ej. "CREDENCIALES_INVALIDAS"
   */
  constructor(message, statusCode = 500, code = 'ERROR_INTERNO') {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
