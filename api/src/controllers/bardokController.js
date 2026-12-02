const bardokService = require('../services/bardokService');
const { success } = require('../utils/apiResponse');

async function listarAsignaturas(req, res, next) {
  try {
    const asignaturas = await bardokService.listarAsignaturas();
    return success(res, { message: 'Asignaturas obtenidas correctamente', data: { asignaturas } });
  } catch (error) {
    return next(error);
  }
}

async function listarTemas(req, res, next) {
  try {
    const temas = await bardokService.listarTemas(req.params.asignaturaId);
    return success(res, { message: 'Temas obtenidos correctamente', data: { temas } });
  } catch (error) {
    return next(error);
  }
}

async function obtenerTema(req, res, next) {
  try {
    const tema = await bardokService.obtenerTema(req.params.asignaturaId, req.params.temaNumero);
    return success(res, { message: 'Tema obtenido correctamente', data: { tema } });
  } catch (error) {
    return next(error);
  }
}

async function listarSubtemas(req, res, next) {
  try {
    const subtemas = await bardokService.listarSubtemas(req.params.asignaturaId, req.params.temaNumero);
    return success(res, { message: 'Subtemas obtenidos correctamente', data: { subtemas } });
  } catch (error) {
    return next(error);
  }
}

async function obtenerSubtema(req, res, next) {
  try {
    const subtema = await bardokService.obtenerSubtema(
      req.params.asignaturaId,
      req.params.temaNumero,
      req.params.subtemaNumero
    );
    return success(res, { message: 'Subtema obtenido correctamente', data: { subtema } });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listarAsignaturas, listarTemas, obtenerTema, listarSubtemas, obtenerSubtema };
