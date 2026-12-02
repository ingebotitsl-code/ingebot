const AppError = require('../utils/AppError');
const chatHistoryRepository = require('../repositories/chatHistoryRepository');

const MODOS_VALIDOS = ['levia', 'bardock'];

/**
 * Crea una conversación genérica (usada típicamente por Bardok; Levia usa
 * su propio flujo de "buscar o crear" en leviaService, porque tiene la
 * restricción adicional de una sola conversación por asignatura).
 */
async function crearChat({ userId, mode, title = null, asignaturaId = null }) {
  if (!MODOS_VALIDOS.includes(mode)) {
    throw new AppError(`El modo "${mode}" no es válido. Debe ser "levia" o "bardock"`, 422, 'MODO_INVALIDO');
  }

  // Con asignatura, la operación es idempotente: una sola conversación por
  // usuario, asignatura y modo. Evita que la interfaz cree un chat nuevo cada
  // vez que el estudiante entra a la materia y pierda su historial.
  if (asignaturaId) {
    const existente = await chatHistoryRepository.buscarPorAsignaturaYModo(userId, asignaturaId, mode);
    if (existente) return existente;
  }

  return chatHistoryRepository.crear({ userId, mode, title, asignaturaId });
}

/**
 * Lista las conversaciones de un usuario. El controlador ya garantiza (vía
 * verifySameUser) que userId corresponde al usuario autenticado.
 */
async function listarChatsDeUsuario(userId) {
  return chatHistoryRepository.listarPorUsuario(userId);
}

/**
 * Obtiene una conversación completa por su session_id, verificando que
 * pertenezca al usuario autenticado. Se usa 404 (no 403) para no revelar
 * siquiera la existencia de conversaciones de otros usuarios.
 */
async function obtenerChatDeUsuario(sessionId, userId) {
  const chat = await chatHistoryRepository.buscarPorSessionId(sessionId);
  if (!chat || chat.user_id !== userId) {
    throw new AppError('Conversación no encontrada', 404, 'CHAT_NO_ENCONTRADO');
  }
  return chat;
}

/**
 * Agrega un mensaje a una conversación existente del usuario autenticado.
 */
async function agregarMensaje(sessionId, userId, { sender, content, topicNumber, subtopicNumber }) {
  // Reutiliza la verificación de propiedad de obtenerChatDeUsuario.
  await obtenerChatDeUsuario(sessionId, userId);

  if (!['user', 'assistant'].includes(sender)) {
    throw new AppError('El campo "sender" debe ser "user" o "assistant"', 422, 'SENDER_INVALIDO');
  }
  if (!content || !content.trim()) {
    throw new AppError('El campo "content" es obligatorio', 422, 'CONTENT_REQUERIDO');
  }

  return chatHistoryRepository.agregarMensaje(sessionId, {
    sender,
    content,
    topicNumber: topicNumber || null,
    subtopicNumber: subtopicNumber || null,
  });
}

module.exports = {
  crearChat,
  listarChatsDeUsuario,
  obtenerChatDeUsuario,
  agregarMensaje,
};
