const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

/**
 * Middleware de autenticación.
 * Lee el header:  Authorization: Bearer <token>
 * Verifica el JWT y adjunta el payload decodificado en req.user.
 *
 * req.user tendrá la forma: { id, email, numero_control }
 * (ver authService.generarToken - nunca incluye password_hash ni secretos).
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Token de autenticación no proporcionado', 401, 'TOKEN_REQUERIDO'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, email, numero_control, iat, exp }
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('El token ha expirado, vuelve a iniciar sesión', 401, 'TOKEN_EXPIRADO'));
    }
    return next(new AppError('Token inválido', 401, 'TOKEN_INVALIDO'));
  }
}

/**
 * Middleware factory: verifica que el :param de la URL (por defecto "userId")
 * coincida con el usuario autenticado por JWT (req.user.id).
 *
 * Regla de negocio (obligatoria en toda la API): el backend NUNCA confía en
 * un userId enviado por el cliente; siempre se usa el userId del JWT como
 * fuente de verdad. Si además la URL trae un :userId, debe coincidir, o se
 * responde 403.
 *
 * Uso: router.get('/user/:userId', authMiddleware, verifySameUser('userId'), controller)
 */
function verifySameUser(paramName = 'userId') {
  return (req, res, next) => {
    const paramValue = req.params[paramName];

    if (paramValue === undefined) {
      // No hay :userId en la URL: no hay nada que comparar, se sigue.
      return next();
    }

    // req.user.id viene del JWT (número); el parámetro de ruta llega como string.
    if (String(req.user.id) !== String(paramValue)) {
      return next(
        new AppError('No tienes permiso para acceder a la información de otro usuario', 403, 'ACCESO_NO_AUTORIZADO')
      );
    }

    return next();
  };
}

module.exports = { authMiddleware, verifySameUser };
