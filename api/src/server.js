require('dotenv').config();
const app = require('./app');
const { testMysqlConnection, closeMysqlPool } = require('./config/mysql');
const { connectMongo, closeMongoConnection } = require('./config/mongodb');

const PORT = process.env.PORT || 3000;

let server;

async function start() {
  try {
    // Verificamos ambas conexiones ANTES de aceptar tráfico HTTP.
    await testMysqlConnection();
    await connectMongo();

    server = app.listen(PORT, () => {
      console.log(`[Servidor] TutorIA ITSL backend escuchando en http://localhost:${PORT}`);
      console.log(`[Servidor] Entorno: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('[Servidor] No fue posible iniciar el servidor:', error.message);
    process.exit(1);
  }
}

/**
 * Apagado controlado: cierra el servidor HTTP y las conexiones a las bases
 * de datos antes de terminar el proceso.
 */
async function shutdown(signal) {
  console.log(`[Servidor] Señal ${signal} recibida. Cerrando de forma ordenada...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await closeMysqlPool();
    await closeMongoConnection();
    console.log('[Servidor] Apagado completado.');
    process.exit(0);
  } catch (error) {
    console.error('[Servidor] Error durante el apagado:', error.message);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
