const mongoose = require('mongoose');

const { Schema } = mongoose;

const MODES = ['levia', 'bardock'];
const SENDERS = ['user', 'assistant'];

/**
 * Colección: chat_history (base de datos ChatBot)
 *
 * Estructura conceptual EXISTENTE (no se elimina ni renombra ningún campo):
 *
 * session_id
 * user_id            -> corresponde a MySQL users.id
 * mode               -> "levia" | "bardock"
 * title
 * summary
 * messages[]
 *    message_id
 *    sender          -> "user" | "assistant"
 *    content
 *    topic_number
 *    subtopic_number
 *    created_at
 * created_at
 * updated_at
 * last_message_at
 *
 * CAMBIO NUEVO (retrocompatible, ver explicación en la respuesta de FASE 1):
 *
 * asignatura_id      -> ObjectId, referencia a asignaturas._id
 *                       Opcional a nivel de esquema (para no romper documentos
 *                       existentes que no lo tienen), pero OBLIGATORIO a nivel
 *                       de aplicación cuando mode === 'levia' (validado en
 *                       leviaService, no aquí).
 *
 * Se agrega un índice único PARCIAL que solo aplica a documentos con
 * mode = 'levia' y asignatura_id definido. Esto garantiza a nivel de base de
 * datos la regla "una sola conversación de Levia por usuario y asignatura",
 * incluso ante peticiones concurrentes, sin afectar documentos de Bardok ni
 * documentos antiguos que no tengan asignatura_id.
 */

const messageSchema = new Schema(
  {
    message_id: { type: String, required: true },
    sender: { type: String, enum: SENDERS, required: true },
    content: { type: String, required: true },
    topic_number: { type: String, default: null },
    subtopic_number: { type: String, default: null },
    created_at: { type: Date, default: Date.now },
  },
  { _id: false, strict: false }
);

const chatHistorySchema = new Schema(
  {
    session_id: { type: String, required: true, unique: true },
    user_id: { type: Number, required: true, index: true }, // referencia lógica a MySQL users.id
    mode: { type: String, enum: MODES, required: true },
    title: { type: String, default: null },
    summary: { type: String, default: null },

    // Campo NUEVO, opcional a nivel de esquema, retrocompatible con documentos existentes.
    asignatura_id: {
      type: Schema.Types.ObjectId,
      ref: 'Asignatura',
      required: false,
      default: null,
    },

    messages: { type: [messageSchema], default: [] },

    last_message_at: { type: Date, default: null },
  },
  {
    collection: 'chat_history', // nombre EXACTO de la colección existente, no se cambia
    strict: false, // tolera campos adicionales de documentos existentes
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

/**
 * Índice único parcial: garantiza que solo pueda existir UN documento con la
 * misma combinación (user_id, asignatura_id, mode='levia').
 * No afecta documentos de Bardok ni documentos antiguos sin asignatura_id,
 * gracias al partialFilterExpression.
 */
chatHistorySchema.index(
  { user_id: 1, asignatura_id: 1, mode: 1 },
  {
    unique: true,
    partialFilterExpression: {
      mode: 'levia',
      asignatura_id: { $type: 'objectId' },
    },
    name: 'uniq_levia_por_usuario_y_asignatura',
  }
);

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
module.exports.MODES = MODES;
module.exports.SENDERS = SENDERS;
