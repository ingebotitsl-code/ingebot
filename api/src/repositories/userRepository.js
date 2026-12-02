const { pool } = require('../config/mysql');
const { USERS_TABLE } = require('../models/mysql/User');

/**
 * Repositorio de usuarios (MySQL).
 * Toda consulta usa placeholders parametrizados (nunca concatenación de
 * strings) para evitar inyección SQL.
 */

/**
 * Busca un usuario por email. Devuelve la fila completa (incluye
 * password_hash) porque este repositorio es de uso interno; el filtrado de
 * campos sensibles se hace en la capa de servicio/controlador antes de
 * responder al cliente.
 */
async function findByEmail(email) {
  const [rows] = await pool.query(`SELECT * FROM ${USERS_TABLE} WHERE email = :email LIMIT 1`, { email });
  return rows[0] || null;
}

async function findByNumeroControl(numeroControl) {
  const [rows] = await pool.query(`SELECT * FROM ${USERS_TABLE} WHERE numero_control = :numeroControl LIMIT 1`, {
    numeroControl,
  });
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.query(`SELECT * FROM ${USERS_TABLE} WHERE id = :id LIMIT 1`, { id });
  return rows[0] || null;
}

/**
 * Crea un nuevo usuario. Se usa cuando la API institucional confirma que el
 * alumno es válido y vigente, pero todavía no existe en MySQL.
 */
async function createUser({ username, email, passwordHash, numeroControl }) {
  const [result] = await pool.query(
    `INSERT INTO ${USERS_TABLE} (username, email, password_hash, numero_control, is_active)
     VALUES (:username, :email, :passwordHash, :numeroControl, 1)`,
    { username, email, passwordHash, numeroControl }
  );
  return findById(result.insertId);
}

/**
 * Actualiza last_login_at al momento actual.
 */
async function updateLastLogin(userId) {
  await pool.query(`UPDATE ${USERS_TABLE} SET last_login_at = NOW() WHERE id = :userId`, { userId });
}

/**
 * Actualiza el password_hash de un usuario (usado si se detecta que el hash
 * almacenado no corresponde al numero_control actual; caso raro, pero se dej
 * a preparado).
 */
async function updatePasswordHash(userId, passwordHash) {
  await pool.query(`UPDATE ${USERS_TABLE} SET password_hash = :passwordHash WHERE id = :userId`, {
    userId,
    passwordHash,
  });
}

/**
 * Elimina un usuario por id.
 * USO EXCLUSIVO: userCleanupService, cuando la API institucional confirma
 * explícitamente que el alumno ya no está vigente. Nunca debe llamarse por
 * errores de red, timeouts o respuestas ambiguas de la API institucional.
 */
async function deleteById(id) {
  const [result] = await pool.query(`DELETE FROM ${USERS_TABLE} WHERE id = :id`, { id });
  return result.affectedRows > 0;
}

/**
 * Sincroniza los datos de un usuario existente con la respuesta más
 * reciente de la API institucional (username, email, numero_control,
 * is_active). Se llama en cada login exitoso de un usuario que ya existía.
 */
async function actualizarDesdeInstitucional(id, { username, email, numeroControl, isActive }) {
  await pool.query(
    `UPDATE ${USERS_TABLE}
     SET username = :username, email = :email, numero_control = :numeroControl, is_active = :isActive
     WHERE id = :id`,
    { id, username, email, numeroControl, isActive }
  );
  return findById(id);
}

module.exports = {
  findByEmail,
  findByNumeroControl,
  findById,
  createUser,
  updateLastLogin,
  updatePasswordHash,
  deleteById,
  actualizarDesdeInstitucional,
};
