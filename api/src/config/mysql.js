const mysql = require('mysql2/promise');
require('dotenv').config();

/**
 * Pool de conexiones MySQL.
 * Se usa un pool (en vez de una sola conexión) para poder atender
 * varias peticiones concurrentes sin abrir/cerrar conexiones constantemente.
 */
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  port: Number(process.env.MYSQL_PORT) || 3306,
  database: process.env.MYSQL_DATABASE,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  namedPlaceholders: true,
});

/**
 * Verifica que la conexión a MySQL funcione correctamente.
 * Se llama una vez al arrancar el servidor (ver server.js).
 */
async function testMysqlConnection() {
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    console.log('[MySQL] Conexión establecida correctamente con la base de datos "%s".', process.env.MYSQL_DATABASE);
  } catch (error) {
    console.error('[MySQL] Error al conectar con la base de datos:', error.message);
    throw error;
  }
}

/**
 * Cierra el pool de conexiones de forma ordenada (usado en apagado controlado del servidor).
 */
async function closeMysqlPool() {
  try {
    await pool.end();
    console.log('[MySQL] Pool de conexiones cerrado correctamente.');
  } catch (error) {
    console.error('[MySQL] Error al cerrar el pool de conexiones:', error.message);
  }
}

module.exports = {
  pool,
  testMysqlConnection,
  closeMysqlPool,
};
