/**
 * Script de migración: crea el índice único parcial en chat_history
 * necesario para garantizar "una sola conversación de Levia por usuario y
 * asignatura".
 *
 * QUÉ HACE:
 *   - Crea (si no existe) el índice:
 *       { user_id: 1, asignatura_id: 1, mode: 1 }
 *     con partialFilterExpression: { mode: 'levia', asignatura_id: { $type: 'objectId' } }
 *
 * QUÉ NO HACE:
 *   - No borra documentos.
 *   - No modifica documentos existentes.
 *   - No afecta documentos de mode='bardock' ni documentos sin asignatura_id.
 *
 * CÓMO EJECUTARLO (una sola vez, antes de usar la API de Levia):
 *
 *   node src/scripts/createIndexes.js
 *
 * Alternativa equivalente directamente en mongosh, si prefieres ejecutarlo
 * tú mismo sin este script:
 *
 *   use ChatBot
 *   db.chat_history.createIndex(
 *     { user_id: 1, asignatura_id: 1, mode: 1 },
 *     {
 *       unique: true,
 *       partialFilterExpression: { mode: "levia", asignatura_id: { $type: "objectId" } },
 *       name: "uniq_levia_por_usuario_y_asignatura"
 *     }
 *   )
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function run() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DATABASE || 'ChatBot',
    });
    console.log('[Migración] Conectado a MongoDB.');

    // Se usa createIndex directamente sobre la colección (NO syncIndexes),
    // para no arriesgarnos a eliminar otros índices que ya existan en
    // chat_history y que este esquema no conozca.
    const collection = mongoose.connection.db.collection('chat_history');

    const indexName = await collection.createIndex(
      { user_id: 1, asignatura_id: 1, mode: 1 },
      {
        unique: true,
        partialFilterExpression: { mode: 'levia', asignatura_id: { $type: 'objectId' } },
        name: 'uniq_levia_por_usuario_y_asignatura',
      }
    );

    console.log('[Migración] Índice creado/verificado correctamente:', indexName);
    process.exit(0);
  } catch (error) {
    console.error('[Migración] Error al crear el índice:', error.message);
    process.exit(1);
  }
}

run();
