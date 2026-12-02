const leviaService = require('../services/leviaService');
const { success } = require('../utils/apiResponse');

/**
 * POST /api/levia/chat
 * Body: { asignaturaId, message, topicNumber?, subtopicNumber?, context? }
 * El userId se toma del JWT, nunca del body.
 *
 * `message` es la pregunta del estudiante tal como la escribió: es lo que se
 * guarda en el historial. `context` es el material de apoyo que arma la
 * interfaz (subtema del temario y reglas de respuesta); va a las instrucciones
 * de sistema de esa llamada y no se guarda ni se reenvía después.
 */
async function chat(req, res, next) {
  try {
    const { asignaturaId, message, topicNumber, subtopicNumber, context } = req.body;
    const resultado = await leviaService.enviarMensaje({
      userId: req.user.id,
      asignaturaId,
      mensaje: message,
      topicNumber: topicNumber ?? null,
      subtopicNumber: subtopicNumber ?? null,
      contexto: context ?? null,
    });
    return success(res, { message: 'Respuesta de Levia generada correctamente', data: resultado });
  } catch (error) {
    return next(error);
  }
}

module.exports = { chat };
