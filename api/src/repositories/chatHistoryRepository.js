const crypto = require('crypto');
const mongoose = require('mongoose');
const ChatHistory = require('../models/mongo/ChatHistory');

/**
 * Repositorio de historial de chats (MongoDB).
 * Encapsula todas las consultas a la colección chat_history.
 */

/**
 * Crea una conversación nueva.
 * @param {{ userId: number, mode: 'levia'|'bardock', title?: string|null, asignaturaId?: string|null }} data
 */
async function crear({ userId, mode, title = null, asignaturaId = null }) {
  const doc = await ChatHistory.create({
    session_id: crypto.randomUUID(),
    user_id: userId,
    mode,
    title,
    summary: null,
    asignatura_id: asignaturaId || null,
    messages: [],
    last_message_at: null,
  });
  return doc;
}

/**
 * Busca la conversación única de Levia para un usuario + asignatura.
 * Es la base de la regla "una sola conversación de Levia por asignatura".
 */
async function buscarConversacionLevia(userId, asignaturaId) {
  return ChatHistory.findOne({ user_id: userId, asignatura_id: asignaturaId, mode: 'levia' });
}

/**
 * Busca la conversación de un usuario para una asignatura y un modo concretos.
 * Generaliza buscarConversacionLevia para que Bardock también pueda reutilizar
 * su conversación en lugar de crear una nueva en cada visita.
 */
async function buscarPorAsignaturaYModo(userId, asignaturaId, mode) {
  if (!asignaturaId) return null;
  return ChatHistory.findOne({ user_id: userId, asignatura_id: asignaturaId, mode });
}

async function buscarPorSessionId(sessionId) {
  return ChatHistory.findOne({ session_id: sessionId });
}

/**
 * Lista las conversaciones de un usuario (vista resumida, sin todos los
 * mensajes completos, para no sobrecargar el listado lateral tipo ChatGPT).
 */
async function listarPorUsuario(userId) {
  return ChatHistory.find({ user_id: userId })
    .select('session_id mode title asignatura_id created_at updated_at last_message_at')
    .sort({ last_message_at: -1, created_at: -1 })
    .lean();
}

/**
 * Agrega un mensaje al arreglo `messages` y actualiza last_message_at.
 * No se usa mongoose "save()" completo para evitar condiciones de carrera
 * al leer-modificar-guardar el arreglo completo; se usa $push atómico.
 */
async function agregarMensaje(sessionId, { sender, content, topicNumber = null, subtopicNumber = null }) {
  const mensaje = {
    message_id: crypto.randomUUID(),
    sender,
    content,
    topic_number: topicNumber,
    subtopic_number: subtopicNumber,
    created_at: new Date(),
  };

  const doc = await ChatHistory.findOneAndUpdate(
    { session_id: sessionId },
    {
      $push: { messages: mensaje },
      $set: { last_message_at: mensaje.created_at },
    },
    { new: true }
  );

  return doc;
}

async function actualizarTitulo(sessionId, title) {
  return ChatHistory.findOneAndUpdate({ session_id: sessionId, title: null }, { $set: { title } }, { new: true });
}

async function actualizarResumen(sessionId, summary) {
  return ChatHistory.findOneAndUpdate({ session_id: sessionId }, { $set: { summary } }, { new: true });
}

/**
 * Elimina TODAS las conversaciones de un usuario.
 * Se usa exclusivamente cuando la API institucional confirma explícitamente
 * que el alumno ya no está vigente (ver userCleanupService).
 * NUNCA se debe invocar por errores de red/timeout/etc.
 */
async function eliminarTodasPorUsuario(userId) {
  const resultado = await ChatHistory.deleteMany({ user_id: userId });
  return resultado.deletedCount;
}

module.exports = {
  crear,
  buscarConversacionLevia,
  buscarPorAsignaturaYModo,
  buscarPorSessionId,
  listarPorUsuario,
  agregarMensaje,
  actualizarTitulo,
  actualizarResumen,
  eliminarTodasPorUsuario,
  isValidObjectId: mongoose.isValidObjectId,
};
