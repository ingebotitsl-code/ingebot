const Anthropic = require('@anthropic-ai/sdk');
const AppError = require('../utils/AppError');

/**
 * claudeService
 * =============
 * Único punto del backend que se comunica con la API de Claude.
 *
 * Requiere en .env:
 *   CLAUDE_API_KEY
 *   CLAUDE_MODEL
 *
 * Mientras CLAUDE_API_KEY no esté configurada (es el caso actual del
 * proyecto), cualquier intento de usar Levia devuelve un error claro
 * (500 CLAUDE_NO_CONFIGURADO) en vez de fallar de forma confusa o de
 * simular una respuesta falsa.
 */

/**
 * Límite de longitud de la respuesta. Se puede ajustar con CLAUDE_MAX_TOKENS
 * en .env; el valor por defecto da margen de sobra para una explicación
 * académica completa. Con el límite anterior (1024) las respuestas largas se
 * cortaban a media frase.
 */
const MAX_TOKENS = Number(process.env.CLAUDE_MAX_TOKENS) || 4096;

/**
 * Si aun así la respuesta llega al tope, se pide una continuación devolviendo
 * lo ya escrito como turno del asistente. Una sola, para acotar el coste.
 */
const CONTINUACIONES = 1;

let client = null;

/**
 * Crea (una sola vez, lazy) el cliente del SDK de Anthropic.
 */
function getClient() {
  if (client) return client;

  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) {
    throw new AppError(
      'La integración con Claude no está configurada todavía (falta CLAUDE_API_KEY en .env)',
      500,
      'CLAUDE_NO_CONFIGURADO'
    );
  }

  client = new Anthropic({ apiKey });
  return client;
}

/**
 * Genera una respuesta de Claude para Levia.
 *
 * @param {Array<{ role: 'user'|'assistant', content: string }>} mensajes - historial de contexto
 * @param {string} systemPrompt - instrucciones de sistema (rol de Levia, asignatura, etc.)
 * @returns {Promise<string>} texto de la respuesta de Claude
 */
async function generarRespuesta(mensajes, systemPrompt) {
  const anthropic = getClient();
  const model = process.env.CLAUDE_MODEL;

  if (!model) {
    throw new AppError('CLAUDE_MODEL no está configurado en .env', 500, 'CLAUDE_NO_CONFIGURADO');
  }

  try {
    let texto = '';
    let turnos = mensajes;
    let recorteFinal = ''; // espacios quitados del turno previo, por si hay que reponerlos

    for (let intento = 0; intento <= CONTINUACIONES; intento += 1) {
      const response = await anthropic.messages.create({
        model,
        max_tokens: MAX_TOKENS,
        system: systemPrompt,
        messages: turnos,
      });

      const parte = response.content
        .filter((bloque) => bloque.type === 'text')
        .map((bloque) => bloque.text)
        .join('\n');

      // Al continuar hubo que quitar los espacios del final del turno anterior;
      // si la continuación no trae espacio propio, se reponen para que las dos
      // palabras del empalme no queden pegadas.
      if (recorteFinal && parte && !/^\s/.test(parte)) texto += recorteFinal;
      recorteFinal = '';

      texto += parte;

      // Si no se cortó por longitud, la respuesta ya está completa.
      if (response.stop_reason !== 'max_tokens' || !texto.trim()) break;

      if (intento === CONTINUACIONES) {
        console.warn('[claudeService] La respuesta siguió llegando al límite de tokens tras continuarla.');
        break;
      }

      // Se le devuelve lo escrito hasta ahora para que siga donde se quedó.
      // La API rechaza un turno del asistente terminado en espacios.
      const recortado = texto.replace(/\s+$/, '');
      recorteFinal = texto.slice(recortado.length);
      texto = recortado;
      turnos = mensajes.concat([{ role: 'assistant', content: recortado }]);
    }

    return texto.trim();
  } catch (err) {
    console.error('[claudeService] Error al llamar a la API de Claude:', err.message);
    throw new AppError('No fue posible obtener una respuesta de Claude en este momento', 502, 'CLAUDE_NO_DISPONIBLE');
  }
}

module.exports = { generarRespuesta };
