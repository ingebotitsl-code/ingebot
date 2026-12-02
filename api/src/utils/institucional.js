const AppError = require('./AppError');

/**
 * Construye el correo institucional a partir de un número de control.
 * El dominio SIEMPRE se lee de ITSL_EMAIL_DOMAIN (nunca hardcodeado).
 *
 * generarCorreoInstitucional("222310264") -> "222310264@itslerdo.edu.mx"
 */
function generarCorreoInstitucional(numeroControl) {
  const dominio = process.env.ITSL_EMAIL_DOMAIN;

  if (!dominio) {
    throw new AppError(
      'ITSL_EMAIL_DOMAIN no está configurado en las variables de entorno',
      500,
      'ITSL_EMAIL_DOMAIN_NO_CONFIGURADO'
    );
  }

  return `${numeroControl}@${dominio}`.toLowerCase();
}

module.exports = { generarCorreoInstitucional };
