const rateLimit = require('express-rate-limit');

/**
 * Límite de intentos para el login: máximo 10 intentos por IP cada 15
 * minutos. Mitiga ataques de fuerza bruta contra el número de control.
 */
const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiados intentos de inicio de sesión. Intenta de nuevo más tarde.',
    error: 'DEMASIADOS_INTENTOS',
  },
});

module.exports = { loginRateLimiter };
