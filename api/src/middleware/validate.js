const { validationResult } = require('express-validator');

/**
 * Middleware genérico para usar después de las reglas de express-validator
 * en cualquier ruta. Si hay errores de validación, responde 422 con el
 * detalle; si no, continúa con next().
 *
 * Uso típico en una ruta:
 *   router.post('/login', [body('email').isEmail(), body('password').notEmpty()], validate, authController.login)
 */
function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const detalles = result.array().map((e) => ({ campo: e.path, mensaje: e.msg }));

  return res.status(422).json({
    success: false,
    message: 'Los datos enviados no son válidos',
    error: 'VALIDACION_FALLIDA',
    detalles,
  });
}

module.exports = validate;
