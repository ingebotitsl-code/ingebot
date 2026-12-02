const userRepository = require('../repositories/userRepository');
const chatHistoryRepository = require('../repositories/chatHistoryRepository');

/**
 * userCleanupService
 * ===================
 *
 * Responsable EXCLUSIVO de eliminar los datos de un usuario cuando la API
 * institucional del ITSL confirma de forma EXPLÍCITA que el alumno ya no
 * está vigente (vigente === false, nunca null/undefined).
 *
 * Este servicio se invoca ÚNICAMENTE desde authService, y solo después de
 * que itslAlumnoService haya devuelto una respuesta interpretable y
 * explícita. authService es responsable de esa validación previa; este
 * servicio confía en que, si fue llamado, la condición ya se confirmó.
 *
 * ⚠️ IMPORTANTE: MySQL y MongoDB son bases de datos independientes. No existe
 * una transacción ACID única entre ambas. Por lo tanto, es posible (aunque
 * poco probable) que una de las dos eliminaciones tenga éxito y la otra
 * falle (por ejemplo, por un corte de red momentáneo). Este servicio:
 *
 *   1. Intenta borrar primero los datos de MongoDB (chat_history del
 *      usuario). Si falla, se registra el error y se detiene SIN borrar
 *      al usuario de MySQL, para no dejar un usuario "fantasma" sin forma
 *      de limpiar después su historial (mientras el usuario siga en MySQL,
 *      se puede reintentar la limpieza completa en el siguiente intento de
 *      login fallido).
 *   2. Solo si el borrado en MongoDB fue exitoso, borra al usuario de
 *      MySQL.
 *
 * En ningún caso se toca la colección `asignaturas`: es información
 * académica compartida por todos los estudiantes, no pertenece a un usuario
 * en particular.
 *
 * @param {{ id: number, email: string }} usuario - usuario de MySQL (ya
 *        existente) que debe eliminarse junto con su historial.
 * @returns {Promise<{ mongoEliminado: boolean, mysqlEliminado: boolean, chatsEliminados: number }>}
 */
async function eliminarDatosUsuarioNoVigente(usuario) {
  const resultado = {
    mongoEliminado: false,
    mysqlEliminado: false,
    chatsEliminados: 0,
  };

  try {
    resultado.chatsEliminados = await chatHistoryRepository.eliminarTodasPorUsuario(usuario.id);
    resultado.mongoEliminado = true;
  } catch (error) {
    console.error(
      `[userCleanupService] No se pudo eliminar chat_history del usuario id=${usuario.id}:`,
      error.message
    );
    // No continuamos con el borrado en MySQL: es más seguro dejar al
    // usuario intacto (login seguirá siendo rechazado por "no vigente" en
    // el próximo intento, y se reintentará la limpieza completa entonces)
    // que borrar el usuario sin haber podido borrar su historial.
    return resultado;
  }

  try {
    await userRepository.deleteById(usuario.id);
    resultado.mysqlEliminado = true;
  } catch (error) {
    console.error(`[userCleanupService] No se pudo eliminar de MySQL al usuario id=${usuario.id}:`, error.message);
    // El historial de Mongo ya se borró pero el usuario sigue en MySQL.
    // Se registra para revisión manual; el login seguirá siendo rechazado
    // por "no vigente" de todas formas.
  }

  console.log(
    `[userCleanupService] Limpieza ejecutada para usuario id=${usuario.id} (email=${usuario.email}): ` +
      `chatsEliminados=${resultado.chatsEliminados}, mongoEliminado=${resultado.mongoEliminado}, mysqlEliminado=${resultado.mysqlEliminado}`
  );

  return resultado;
}

module.exports = { eliminarDatosUsuarioNoVigente };
