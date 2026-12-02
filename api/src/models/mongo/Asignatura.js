const mongoose = require('mongoose');

const { Schema } = mongoose;

/**
 * Colección: asignaturas (base de datos ChatBot)
 *
 * Estructura conceptual (ya existente, NO se modifica):
 *
 * asignatura
 *  |-- nombre
 *  |-- temas[]
 *       |-- numero (string, ej. "1", "2")
 *       |-- titulo
 *       |-- texto
 *       |-- subtemas[]
 *            |-- numero (string, ej. "1.1", "1.2")
 *            |-- titulo
 *            |-- texto
 *            |-- ejemplos[]
 *
 * NOTA: `strict: false` en subtema/tema/asignatura se evita a propósito;
 * en su lugar se dejan los esquemas flexibles con campos no requeridos,
 * para no romper documentos existentes que puedan tener variaciones menores
 * de estructura. No se agrega validación estricta que pueda rechazar
 * documentos reales ya guardados.
 */

const subtemaSchema = new Schema(
  {
    numero: { type: String }, // ej. "1.1"
    titulo: { type: String },
    texto: { type: String },
    ejemplos: { type: [Schema.Types.Mixed], default: [] },
  },
  { _id: false, strict: false }
);

const temaSchema = new Schema(
  {
    numero: { type: String }, // ej. "1"
    titulo: { type: String },
    texto: { type: String },
    subtemas: { type: [subtemaSchema], default: [] },
  },
  { _id: false, strict: false }
);

const asignaturaSchema = new Schema(
  {
    nombre: { type: String, required: true },
    temas: { type: [temaSchema], default: [] },
  },
  {
    collection: 'asignaturas', // nombre EXACTO de la colección existente, no se cambia
    strict: false, // tolera campos adicionales ya existentes en los documentos actuales
    timestamps: false,
  }
);

module.exports = mongoose.model('Asignatura', asignaturaSchema);
