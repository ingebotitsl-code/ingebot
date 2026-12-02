const authService = require('../services/authService');
const { success } = require('../utils/apiResponse');

/**
 * POST /api/auth/login
 * Body esperado: { "email": "222310264@itslerdo.edu.mx", "password": "222310264" }
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { usuario, alumno, token } = await authService.login({ email, password });

    return success(res, {
      statusCode: 200,
      message: 'Inicio de sesión exitoso',
      data: { usuario, alumno, token },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { login };
