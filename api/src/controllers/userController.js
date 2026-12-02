const userRepository = require('../repositories/userRepository');
const { toPublicUser } = require('../models/mysql/User');
const { success } = require('../utils/apiResponse');
const AppError = require('../utils/AppError');

/**
 * GET /api/users/:id
 * Protegido con JWT. Un usuario solo puede consultar su propia información
 * (la comparación :id vs req.user.id ya la hace el middleware verifySameUser,
 * montado en la ruta con el nombre de parámetro "id").
 */
async function getById(req, res, next) {
  try {
    const usuario = await userRepository.findById(req.params.id);

    if (!usuario) {
      throw new AppError('Usuario no encontrado', 404, 'USUARIO_NO_ENCONTRADO');
    }

    return success(res, {
      statusCode: 200,
      message: 'Usuario obtenido correctamente',
      data: { usuario: toPublicUser(usuario) },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getById };
