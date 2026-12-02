const chatService = require('../services/chatService');
const { success } = require('../utils/apiResponse');

/**
 * POST /api/chats
 * Body: { mode: 'levia'|'bardock', title?: string }
 * El userId SIEMPRE se toma del JWT, nunca del body.
 */
async function crear(req, res, next) {
  try {
    const { mode, title, asignaturaId } = req.body;
    const chat = await chatService.crearChat({ userId: req.user.id, mode, title, asignaturaId });
    return success(res, { statusCode: 201, message: 'Conversación creada correctamente', data: { chat } });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/chats/user/:userId
 * Protegido por verifySameUser('userId'): solo se pueden listar los propios chats.
 */
async function listarPorUsuario(req, res, next) {
  try {
    const chats = await chatService.listarChatsDeUsuario(Number(req.params.userId));
    return success(res, { message: 'Conversaciones obtenidas correctamente', data: { chats } });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/chats/:sessionId
 * La pertenencia se verifica contra req.user.id (JWT), no contra ningún dato del cliente.
 */
async function obtenerPorSessionId(req, res, next) {
  try {
    const chat = await chatService.obtenerChatDeUsuario(req.params.sessionId, req.user.id);
    return success(res, { message: 'Conversación obtenida correctamente', data: { chat } });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/chats/:sessionId/messages
 * Body: { sender: 'user'|'assistant', content, topicNumber?, subtopicNumber? }
 */
async function agregarMensaje(req, res, next) {
  try {
    const { sender, content, topicNumber, subtopicNumber } = req.body;
    const chat = await chatService.agregarMensaje(req.params.sessionId, req.user.id, {
      sender,
      content,
      topicNumber,
      subtopicNumber,
    });
    return success(res, { statusCode: 201, message: 'Mensaje agregado correctamente', data: { chat } });
  } catch (error) {
    return next(error);
  }
}

module.exports = { crear, listarPorUsuario, obtenerPorSessionId, agregarMensaje };
