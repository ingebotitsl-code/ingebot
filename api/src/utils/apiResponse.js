/**
 * Helpers para mantener el mismo formato de respuesta JSON en toda la API:
 *
 * Éxito:
 * { "success": true, "message": "...", "data": {} }
 *
 * Error:
 * { "success": false, "message": "...", "error": "CODIGO_ERROR" }
 */

function success(res, { statusCode = 200, message = 'Operación realizada correctamente', data = {} } = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

function error(res, { statusCode = 500, message = 'Ocurrió un error inesperado', code = 'ERROR_INTERNO' } = {}) {
  return res.status(statusCode).json({
    success: false,
    message,
    error: code,
  });
}

module.exports = { success, error };
