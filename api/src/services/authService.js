const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { generarCorreoInstitucional } = require('../utils/institucional');
const userRepository = require('../repositories/userRepository');
const itslAlumnoService = require('./itslAlumnoService');
const userCleanupService = require('./userCleanupService');
const { toPublicUser } = require('../models/mysql/User');

const BCRYPT_SALT_ROUNDS = 10;

/**
 * ESTRATEGIA DE LOGIN (actualizada con la respuesta real de la API ITSL):
 *
 * 1. email + password llegan del cliente. password === numero_control.
 * 2. Se calcula el correo institucional ESPERADO a partir del password
 *    (numero_control) con generarCorreoInstitucional(). Si el email
 *    enviado no coincide, se rechaza de inmediato (401), sin consultar
 *    nada más: esto evita que alguien use el numero_control de un alumno
 *    junto con un correo arbitrario.
 * 3. Si el usuario YA existe en MySQL:
 *      - se compara password contra password_hash con bcrypt.
 *      - si no coincide -> 401 CREDENCIALES_INVALIDAS (no se llega a llamar
 *        a la API institucional).
 * 4. Se consulta SIEMPRE la API institucional (usuarios nuevos y
 *    existentes), porque la vigencia puede cambiar con el tiempo:
 *      - no encontrado -> 404 ALUMNO_NO_EXISTE (no se borra nada)
 *      - encontrado y vigente === false (activo === 0, EXPLÍCITO) ->
 *        se eliminan sus datos (userCleanupService) y se rechaza con
 *        403 ALUMNO_NO_VIGENTE
 *      - cualquier error de red/timeout/formato inesperado de la API ya se
 *        lanza como AppError 500/502 DENTRO de itslAlumnoService, antes de
 *        llegar aquí: nunca se borra nada por esos casos.
 * 5. Si el alumno es válido y vigente (activo === 1):
 *      - si no existía en MySQL, se crea con los datos reales de la API
 *        (nombreAlumno -> username, numeroControl -> numero_control,
 *        correo generado -> email).
 *      - si ya existía, se sincronizan username/email/numero_control/is_active
 *        con la respuesta más reciente de la API.
 * 6. Se actualiza last_login_at.
 * 7. Se genera un JWT con { id, email, numero_control } (sin password_hash).
 * 8. Se devuelve el usuario público + el token.
 */
async function login({ email, password }) {
  if (!email || !password) {
    throw new AppError('Email y contraseña son obligatorios', 400, 'CREDENCIALES_REQUERIDAS');
  }

  // El password ES el numero_control, tal como está definido en la
  // especificación del proyecto.
  const numeroControl = password;

  const correoEsperado = generarCorreoInstitucional(numeroControl);
  if (email.toLowerCase() !== correoEsperado) {
    // No se revela cuál de los dos datos es incorrecto: evita que alguien
    // use el numero_control de otro alumno con un correo arbitrario, o
    // viceversa.
    throw new AppError('Correo o contraseña incorrectos', 401, 'CREDENCIALES_INVALIDAS');
  }

  const usuarioExistente = await userRepository.findByEmail(email);

  if (usuarioExistente) {
    const passwordCoincide = await bcrypt.compare(password, usuarioExistente.password_hash);
    if (!passwordCoincide) {
      throw new AppError('Correo o contraseña incorrectos', 401, 'CREDENCIALES_INVALIDAS');
    }
  }

  // Validación institucional: se ejecuta siempre, exista o no el usuario
  // localmente, porque la vigencia del alumno puede cambiar con el tiempo.
  const alumno = await itslAlumnoService.consultarAlumno(numeroControl);


  if (!alumno.encontrado) {
    throw new AppError('El número de control no corresponde a un alumno registrado', 404, 'ALUMNO_NO_EXISTE');
  }

  if (!alumno.vigente) {
    // Confirmación EXPLÍCITA (activo === 0) de que el alumno ya no está vigente.
    if (usuarioExistente) {
      await userCleanupService.eliminarDatosUsuarioNoVigente(usuarioExistente);
    }
    throw new AppError('El alumno no se encuentra vigente', 403, 'ALUMNO_NO_VIGENTE');
  }

  let usuario = usuarioExistente;

  if (!usuario) {
    // Alumno válido y vigente, pero todavía no tiene cuenta en MySQL: se crea
    // con los datos reales devueltos por la API institucional.
    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    usuario = await userRepository.createUser({
      username: alumno.nombreAlumno,
      email: correoEsperado,
      passwordHash,
      numeroControl: alumno.numeroControl,
    });
  } else {
    // Usuario existente: se sincronizan sus datos con la respuesta más
    // reciente de la API institucional.
    usuario = await userRepository.actualizarDesdeInstitucional(usuario.id, {
      username: alumno.nombreAlumno,
      email: correoEsperado,
      numeroControl: alumno.numeroControl,
      isActive: 1,
    });
  }

  await userRepository.updateLastLogin(usuario.id);
  usuario.last_login_at = new Date();

  const token = generarToken(usuario);

  return {
    usuario: toPublicUser(usuario),
    // Datos adicionales de la API institucional, útiles para el frontend,
    // que NO se almacenan como columnas nuevas en MySQL (carrera y sistema
    // escolar viven únicamente en la respuesta de login, no en la tabla users).
    alumno: {
      carrera: alumno.carrera,
      sistemaEscolar: alumno.sistemaEscolar,
    },
    token,
  };
}

/**
 * Genera el JWT de sesión.
 * El payload contiene SOLO lo necesario para identificar al usuario;
 * nunca incluye password_hash, tokens institucionales ni otros secretos.
 */
function generarToken(usuario) {
  const payload = {
    id: usuario.id,
    email: usuario.email,
    numero_control: usuario.numero_control,
  };

  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

module.exports = { login, generarToken };
