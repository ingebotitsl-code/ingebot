const axios = require('axios');
const AppError = require('../utils/AppError');

/**
 * Servicio de integración con la API institucional de alumnos del ITSL.
 *
 * URL y token SIEMPRE se leen de variables de entorno (nunca hardcodeados):
 *   ITSL_ALUMNO_API_URL
 *   ITSL_API_TOKEN
 *
 * Respuesta REAL confirmada de la API (ya no es un supuesto):
 * {
 *   "status": "OK",
 *   "length": 1,
 *   "data": [
 *     {
 *       "numeroControl": "222310264",
 *       "nombreAlumno": "CRISTOPHER ENRIQUE D SAMPER ZAMARRIPA",
 *       "carrera": "INGENIERÍA EN SISTEMAS COMPUTACIONALES",
 *       "activo": 1,
 *       "sistemaEscolar": "presencial"
 *     }
 *   ]
 * }
 *
 * Interpretación:
 *   - encontrado = (status === "OK") && (length > 0) && data[0] existe
 *   - vigente    = data[0].activo === 1   (activo === 0 => no vigente)
 *   - Si `activo` no es exactamente 0 ni 1, o la forma de la respuesta no
 *     coincide con lo esperado, se trata como un error de interpretación
 *     (502), NUNCA como "no vigente": no se debe borrar nada por no poder
 *     interpretar la respuesta.
 */

/**
 * Hace la petición HTTP real a la API institucional.
 * @param {string} numeroControl
 * @returns {Promise<object>} respuesta cruda de la API (sin interpretar)
 */
async function llamarApiAlumno(numeroControl) {
 // Modo simulado: solo para entornos fuera de la red del ITSL (pruebas).
  // Se enciende con ITSL_API_MODO=simulado y acepta solo los números
  // de control listados en ITSL_ALUMNOS_PRUEBA (separados por comas).
  if (process.env.ITSL_API_MODO === 'simulado') {
    const permitidos = (process.env.ITSL_ALUMNOS_PRUEBA || '')
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean);

    if (!permitidos.includes(String(numeroControl))) {
      return { status: 'OK', length: 0, data: [] };
    }

    return {
      status: 'OK',
      length: 1,
      data: [
        {
          numeroControl: String(numeroControl),
          nombreAlumno: 'ALUMNO DE PRUEBA',
          carrera: 'INGENIERÍA EN SISTEMAS COMPUTACIONALES',
          activo: 1,
          sistemaEscolar: 'presencial',
        },
      ],
    };
  }

  const baseUrl = process.env.ITSL_ALUMNO_API_URL;
  const token = process.env.ITSL_API_TOKEN;

  if (!baseUrl || !token) {
    throw new AppError(
      'La integración con la API institucional no está configurada (faltan variables de entorno)',
      500,
      'ITSL_API_NO_CONFIGURADA'
    );
  }

  try {
    const response = await axios.get(baseUrl, {
      params: { token, no_control: numeroControl },
      timeout: 8000,
    });

    return response.data;
  } catch (err) {
    if (err.response) {
      console.error(
        '[itslAlumnoService] La API institucional respondió con error:',
        err.response.status,
        err.response.data
      );
    } else {
      console.error('[itslAlumnoService] No se pudo contactar la API institucional:', err.message);
    }

    // Timeout, red caída, DNS, HTTP 500 del lado institucional, etc.
    // Se lanza como error de servicio ANTES de interpretar nada: nunca se
    // llega a considerar esto como "no vigente".
    throw new AppError(
      'No fue posible validar al alumno con la API institucional en este momento',
      502,
      'ITSL_API_NO_DISPONIBLE'
    );
  }
}

/**
 * Interpreta la respuesta REAL de la API institucional.
 *
 * @param {any} raw - lo que devolvió llamarApiAlumno()
 * @returns {{
 *   encontrado: boolean,
 *   vigente: boolean,
 *   numeroControl?: string,
 *   nombreAlumno?: string,
 *   carrera?: string,
 *   sistemaEscolar?: string
 * }}
 */
function interpretarRespuestaAlumno(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new AppError(
      'La API institucional devolvió una respuesta con formato inesperado',
      502,
      'ITSL_RESPUESTA_INESPERADA'
    );
  }

  const { status, length, data } = raw;

  const noEncontrado = status !== 'OK' || !length || length <= 0 || !Array.isArray(data) || data.length === 0;

  if (noEncontrado) {
    return { encontrado: false, vigente: false };
  }

  const alumno = data[0];

  if (alumno.activo !== 0 && alumno.activo !== 1) {
    // Formato inesperado en el único campo que decide la vigencia: no se
    // asume nada, se trata como error de interpretación (nunca como "no
    // vigente"), para no arriesgarse a borrar datos por una respuesta que
    // no se entiende.
    throw new AppError(
      'La API institucional devolvió un valor inesperado para el campo "activo"',
      502,
      'ITSL_RESPUESTA_INESPERADA'
    );
  }

  return {
    encontrado: true,
    vigente: alumno.activo === 1,
    numeroControl: alumno.numeroControl,
    nombreAlumno: alumno.nombreAlumno,
    carrera: alumno.carrera,
    sistemaEscolar: alumno.sistemaEscolar,
  };
}

/**
 * Consulta y valida un alumno por número de control.
 * @param {string} numeroControl
 */
async function consultarAlumno(numeroControl) {
  const raw = await llamarApiAlumno(numeroControl);
  return interpretarRespuestaAlumno(raw);
}

module.exports = {
  consultarAlumno,
  // Se exporta también para poder probarla de forma aislada (script de
  // prueba / unit tests) con la respuesta real ya confirmada.
  interpretarRespuestaAlumno,
};
