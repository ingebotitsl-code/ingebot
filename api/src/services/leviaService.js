const AppError = require('../utils/AppError');
const chatHistoryRepository = require('../repositories/chatHistoryRepository');
const asignaturaRepository = require('../repositories/asignaturaRepository');
const claudeService = require('./claudeService');

/**
 * leviaService
 * ============
 *
 * ESTRATEGIA DE CONTEXTO/TOKENS (tal como se pidió documentar):
 *   - Se envían a Claude, como máximo, los últimos CONTEXTO_MAX_MENSAJES
 *     mensajes de la conversación (recientes = más relevantes para la
 *     respuesta inmediata).
 *   - Si la conversación tiene más mensajes que ese límite, el campo
 *     `summary` (memoria resumida de todo lo anterior) se antepone como
 *     parte del system prompt, para no perder contexto de largo plazo sin
 *     tener que reenviar la conversación completa (control de tokens).
 *   - `summary` se regenera con Claude solo cuando el número de mensajes
 *     "fuera de la ventana reciente" cruza un múltiplo de
 *     RESUMEN_CADA_N_MENSAJES, para no hacer una llamada extra a Claude en
 *     cada mensaje.
 *   - El historial COMPLETO siempre se conserva en MongoDB (`messages[]`);
 *     esta estrategia solo decide qué se le manda a Claude como contexto,
 *     nunca borra ni recorta lo guardado en base de datos.
 */

const CONTEXTO_MAX_MENSAJES = 12;
const RESUMEN_CADA_N_MENSAJES = 10;
const TITULO_MAX_CARACTERES = 60;

/**
 * Busca (o crea, si no existe) la conversación única de Levia para un
 * usuario y una asignatura. Maneja la condición de carrera del índice único
 * parcial de MongoDB: si dos peticiones simultáneas intentan crear la
 * primera conversación al mismo tiempo, una gana la inserción y la otra
 * recibe un error de duplicado (E11000); en ese caso, simplemente se
 * recupera la conversación que sí se creó.
 */
async function obtenerOCrearConversacion(userId, asignaturaId) {
  const existente = await chatHistoryRepository.buscarConversacionLevia(userId, asignaturaId);
  if (existente) return existente;

  try {
    return await chatHistoryRepository.crear({ userId, mode: 'levia', asignaturaId });
  } catch (error) {
    if (error && error.code === 11000) {
      // Otra petición concurrente ya creó la conversación: la recuperamos.
      const creadaPorOtraPeticion = await chatHistoryRepository.buscarConversacionLevia(userId, asignaturaId);
      if (creadaPorOtraPeticion) return creadaPorOtraPeticion;
    }
    throw error;
  }
}

/**
 * Construye el system prompt de Levia para una asignatura dada, incluyendo
 * el resumen de la conversación si existe.
 */
function construirSystemPrompt(asignatura, summary, contexto) {
  let prompt =
    `Eres Levia, un tutor académico del Instituto Tecnológico Superior de Lerdo, ` +
    `especializado en la asignatura "${asignatura.nombre}". ` +
    `Responde de forma clara, precisa y pedagógica, adaptando el nivel al de un estudiante universitario.`;

  // El material de referencia y las reglas de la interfaz van aquí y no en el
  // mensaje del usuario: así lo que se guarda en el historial es la pregunta
  // del estudiante tal como la escribió, y no el texto de apoyo.
  if (contexto) {
    prompt += `\n\n${contexto}`;
  }

  if (summary) {
    prompt += `\n\nResumen de la conversación previa con este estudiante (memoria de largo plazo, úsalo como contexto): ${summary}`;
  }

  return prompt;
}

/**
 * Decide si conviene regenerar el `summary` y, si es así, lo hace con Claude
 * a partir de los mensajes que quedan fuera de la ventana de contexto
 * reciente. Actualiza el campo `summary` en MongoDB si se regeneró.
 */
async function actualizarResumenSiCorresponde(chat) {
  const totalMensajes = chat.messages.length;
  const fueraDeVentana = totalMensajes - CONTEXTO_MAX_MENSAJES;

  if (fueraDeVentana <= 0) return chat.summary || null;

  const yaExisteResumenReciente = chat.summary && fueraDeVentana % RESUMEN_CADA_N_MENSAJES !== 0;
  if (yaExisteResumenReciente) return chat.summary;

  const mensajesAntiguos = chat.messages.slice(0, fueraDeVentana);
  const textoPlano = mensajesAntiguos
    .map((m) => `${m.sender === 'user' ? 'Estudiante' : 'Levia'}: ${m.content}`)
    .join('\n');

  try {
    const resumen = await claudeService.generarRespuesta(
      [
        {
          role: 'user',
          content:
            `Resume en un párrafo breve (máximo 100 palabras) los puntos clave de la siguiente ` +
            `conversación académica, para usarse como memoria de contexto en el futuro:\n\n${textoPlano}`,
        },
      ],
      'Eres un asistente que resume conversaciones académicas de forma breve y objetiva.'
    );

    await chatHistoryRepository.actualizarResumen(chat.session_id, resumen);
    return resumen;
  } catch (error) {
    // Si falla la generación del resumen (p. ej. Claude no configurado
    // todavía), no se interrumpe la conversación: simplemente se continúa
    // sin resumen actualizado, usando el que ya existiera (o ninguno).
    console.warn('[leviaService] No se pudo actualizar el resumen:', error.message);
    return chat.summary || null;
  }
}

/**
 * Genera el título inicial de la conversación a partir del primer mensaje
 * del usuario (truncado). No se usa una llamada extra a Claude para esto,
 * para mantenerlo simple, gratuito y determinista; puede sustituirse en el
 * futuro por un título generado por Claude si se desea uno más elaborado.
 */
function generarTituloDesdeMensaje(mensaje) {
  const limpio = mensaje.trim().replace(/\s+/g, ' ');
  if (limpio.length <= TITULO_MAX_CARACTERES) return limpio;

  const cortado = limpio.slice(0, TITULO_MAX_CARACTERES);
  const ultimoEspacio = cortado.lastIndexOf(' ');
  return `${ultimoEspacio > 20 ? cortado.slice(0, ultimoEspacio) : cortado}…`;
}

/**
 * Punto de entrada de POST /api/levia/chat.
 *
 * Los campos topicNumber y subtopicNumber son opcionales: la interfaz los
 * envía cuando el estudiante está consultando un subtema del temario, para que
 * la respuesta quede rotulada con su tema al recuperar el historial.
 *
 * @param {{ userId: number, asignaturaId: string, mensaje: string,
 *           topicNumber?: string|null, subtopicNumber?: string|null }} params
 */
async function enviarMensaje({
  userId,
  asignaturaId,
  mensaje,
  topicNumber = null,
  subtopicNumber = null,
  contexto = null,
}) {
  if (!asignaturaId || !mensaje || !mensaje.trim()) {
    throw new AppError('asignaturaId y message son obligatorios', 400, 'DATOS_INCOMPLETOS');
  }

  const asignatura = await asignaturaRepository.buscarPorId(asignaturaId);
  if (!asignatura) {
    throw new AppError('La asignatura indicada no existe', 404, 'ASIGNATURA_NO_ENCONTRADA');
  }

  let chat = await obtenerOCrearConversacion(userId, asignaturaId);

  // 1. Guardar el mensaje del usuario.
  chat = await chatHistoryRepository.agregarMensaje(chat.session_id, {
    sender: 'user',
    content: mensaje,
    topicNumber,
    subtopicNumber,
  });

  // 2. Título inicial (solo si todavía no existe uno).
  if (!chat.title) {
    const tituloGenerado = generarTituloDesdeMensaje(mensaje);
    const actualizado = await chatHistoryRepository.actualizarTitulo(chat.session_id, tituloGenerado);
    if (actualizado) chat = actualizado;
  }

  // 3. Estrategia de contexto: resumen (si aplica) + últimos N mensajes.
  const summaryActualizado = await actualizarResumenSiCorresponde(chat);
  const mensajesRecientes = chat.messages.slice(-CONTEXTO_MAX_MENSAJES);

  const contextoParaClaude = mensajesRecientes.map((m) => ({
    role: m.sender === 'user' ? 'user' : 'assistant',
    content: m.content,
  }));

  const systemPrompt = construirSystemPrompt(asignatura, summaryActualizado, contexto);

  // 4. Llamar a Claude.
  const respuestaClaude = await claudeService.generarRespuesta(contextoParaClaude, systemPrompt);

  // 5. Guardar la respuesta del asistente.
  chat = await chatHistoryRepository.agregarMensaje(chat.session_id, {
    sender: 'assistant',
    content: respuestaClaude,
    topicNumber,
    subtopicNumber,
  });

  return {
    sessionId: chat.session_id,
    title: chat.title,
    respuesta: respuestaClaude,
  };
}

module.exports = { enviarMensaje };
