const mongoose = require('mongoose');
require('dotenv').config();

/**
 * Conexión a MongoDB usando Mongoose.
 *
 * Se eligió Mongoose (en vez del driver nativo de MongoDB) porque:
 *  - Da validación de esquema declarativa, útil para "asignaturas" (temas[] -> subtemas[] -> ejemplos[])
 *    y para "chat_history" (mensajes[] embebidos).
 *  - Simplifica operaciones "buscar o crear" (findOneAndUpdate con upsert), que son
 *    exactamente lo que necesita la regla de "una sola conversación de Levia por asignatura".
 *  - Maneja de forma más simple la validación de ObjectId y las referencias (ref) entre
 *    "chat_history.asignatura_id" y "asignaturas._id".
 *
 * IMPORTANTE: no se cambia el nombre de la base de datos (ChatBot) ni de las colecciones
 * existentes (asignaturas, chat_history). Mongoose por defecto pluraliza los nombres de
 * colección a partir del modelo; por eso cada modelo especifica explícitamente el nombre
 * real de la colección para evitar que Mongoose intente usar un nombre distinto.
 */
async function connectMongo() {
  try {
    const uri = process.env.MONGODB_URI;
    const dbName = process.env.MONGODB_DATABASE || 'ChatBot';

    await mongoose.connect(uri, {
      dbName,
      // Se desactiva la creación automática de índices al conectar.
      // Los índices (incluido el índice único parcial de chat_history) se
      // gestionan explícitamente mediante src/scripts/createIndexes.js,
      // para que ninguna modificación de la base de datos ocurra sin que
      // el equipo la ejecute y la vea de forma consciente.
      autoIndex: false,
    });

    console.log('[MongoDB] Conexión establecida correctamente con la base de datos "%s".', dbName);
  } catch (error) {
    console.error('[MongoDB] Error al conectar con la base de datos:', error.message);
    throw error;
  }
}

/**
 * Cierra la conexión de Mongoose de forma ordenada.
 */
async function closeMongoConnection() {
  try {
    await mongoose.connection.close();
    console.log('[MongoDB] Conexión cerrada correctamente.');
  } catch (error) {
    console.error('[MongoDB] Error al cerrar la conexión:', error.message);
  }
}

mongoose.connection.on('error', (error) => {
  console.error('[MongoDB] Error en la conexión:', error.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB] Conexión desconectada.');
});

module.exports = {
  connectMongo,
  closeMongoConnection,
};
