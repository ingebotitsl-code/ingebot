const { Router } = require('express');
const { body } = require('express-validator');
const leviaController = require('../controllers/leviaController');
const { authMiddleware } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = Router();

router.use(authMiddleware);

/**
 * @openapi
 * /api/levia/chat:
 *   post:
 *     tags: [Levia]
 *     summary: Envía un mensaje a Levia para una asignatura (crea la conversación si no existe; reutiliza la existente si ya existe)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [asignaturaId, message]
 *             properties:
 *               asignaturaId: { type: string, description: "_id de MongoDB de la asignatura" }
 *               message: { type: string }
 *     responses:
 *       200: { description: Respuesta generada por Levia }
 *       404: { description: Asignatura no encontrada }
 *       502: { description: Claude no disponible }
 */

router.post(
  '/chat',
  [
    body('asignaturaId').notEmpty().withMessage('asignaturaId es obligatorio'),
    body('message').notEmpty().withMessage('message es obligatorio'),
  ],
  validate,
  leviaController.chat
);

module.exports = router;
