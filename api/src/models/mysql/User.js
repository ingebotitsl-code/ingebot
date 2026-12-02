/**
 * Modelo de la tabla "users" (MySQL).
 *
 * No se usa un ORM: el acceso a datos real vive en
 * src/repositories/userRepository.js, mediante consultas SQL parametrizadas
 * (mysql2). Este archivo documenta la estructura EXACTA de la tabla, tal como
 * ya existe en la base de datos "tutoria", y no debe usarse para generar
 * migraciones automáticas ni para alterar la tabla.
 *
 * Estructura real de la tabla (NO modificar):
 *
 * id                  INT(11) PRIMARY KEY AUTO_INCREMENT
 * username            VARCHAR(150) NOT NULL
 * email               VARCHAR(200) NOT NULL UNIQUE
 * password_hash       VARCHAR(255) NOT NULL
 * numero_control      VARCHAR(30) NOT NULL UNIQUE
 * is_active           TINYINT(1) NOT NULL DEFAULT 1
 * created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
 * last_login_at       DATETIME NULL
 */

const USERS_TABLE = 'users';

/**
 * Campos que es seguro devolver al frontend (Laravel).
 * NUNCA incluir password_hash aquí.
 */
const PUBLIC_USER_FIELDS = [
  'id',
  'username',
  'email',
  'numero_control',
  'is_active',
  'created_at',
  'last_login_at',
];

/**
 * Filtra un registro de usuario dejando solo los campos públicos.
 * @param {object} userRow - fila cruda proveniente de MySQL
 * @returns {object|null}
 */
function toPublicUser(userRow) {
  if (!userRow) return null;
  const publicUser = {};
  for (const field of PUBLIC_USER_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(userRow, field)) {
      publicUser[field] = userRow[field];
    }
  }
  return publicUser;
}

module.exports = {
  USERS_TABLE,
  PUBLIC_USER_FIELDS,
  toPublicUser,
};
