const AppError = require('../utils/AppError');
const { error: errorResponse } = require('../utils/apiResponse');

/**
 * Middleware centralizado de manejo de errores.
 * Debe registrarse SIEMPRE al final de todos los app.use()/rutas en app.js.
 *
 * - Si el error es un AppError (controlado, esperado por la lógica de negocio),
 *   se responde con su statusCode y code tal cual.
 * - Cualquier otro error (bug, excepción no controlada) se responde como 500,
 *   sin filtrar detalles internos (stack, mensajes de driver, etc.) al cliente.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return errorResponse(res, {
      statusCode: err.statusCode,
      message: err.message,
      code: err.code,
    });
  }

  // Error no controlado: se registra en consola con detalle, pero NUNCA se
  // expone al cliente información interna (evita fugas de secretos/stack).
  console.error('[ErrorHandler] Error no controlado:', err);

  return errorResponse(res, {
    statusCode: 500,
    message: 'Ocurrió un error inesperado en el servidor',
    code: 'ERROR_INTERNO',
  });
}

module.exports = errorHandler;
