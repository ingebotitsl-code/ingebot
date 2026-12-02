const { Router } = require('express');
const { body } = require('express-validator');
const chatController = require('../controllers/chatController');
const { authMiddleware, verifySameUser } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = Router();

router.use(authMiddleware);

/**
 * @openapi
 * /api/chats:
 *   post:
 *     tags: [Chats]
 *     summary: Crea una conversación (usada por Bardok; Levia usa /api/levia/chat)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [mode]
 *             properties:
 *               mode: { type: string, enum: [levia, bardock] }
 *               title: { type: string }
 *     responses:
 *       201: { description: Conversación creada }
 */

router.post(
  '/',
  [
    body('mode').isIn(['levia', 'bardock']).withMessage('mode debe ser "levia" o "bardock"'),
    body('asignaturaId').optional().isMongoId().withMessage('asignaturaId debe ser un identificador válido'),
  ],
  validate,
  chatController.crear
);

/**
 * @openapi
 * /api/chats/user/{userId}:
 *   get:
 *     tags: [Chats]
 *     summary: Lista las conversaciones de un usuario (solo las propias)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Lista de conversaciones }
 *       403: { description: Intento de acceder a chats de otro usuario }
 */
router.get('/user/:userId', verifySameUser('userId'), chatController.listarPorUsuario);

/**
 * @openapi
 * /api/chats/{sessionId}:
 *   get:
 *     tags: [Chats]
 *     summary: Obtiene una conversación completa (solo si pertenece al usuario autenticado)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Conversación obtenida }
 *       404: { description: Conversación no encontrada (propia o de otro usuario) }
 */
router.get('/:sessionId', chatController.obtenerPorSessionId);

/**
 * @openapi
 * /api/chats/{sessionId}/messages:
 *   post:
 *     tags: [Chats]
 *     summary: Agrega un mensaje a una conversación existente
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [sender, content]
 *             properties:
 *               sender: { type: string, enum: [user, assistant] }
 *               content: { type: string }
 *               topicNumber: { type: string }
 *               subtopicNumber: { type: string }
 *     responses:
 *       201: { description: Mensaje agregado }
 */

router.post(
  '/:sessionId/messages',
  [
    body('sender').isIn(['user', 'assistant']).withMessage('sender debe ser "user" o "assistant"'),
    body('content').notEmpty().withMessage('content es obligatorio'),
  ],
  validate,
  chatController.agregarMensaje
);

module.exports = router;
