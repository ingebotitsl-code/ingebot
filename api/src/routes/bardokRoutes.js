const { Router } = require('express');
const bardokController = require('../controllers/bardokController');
const { authMiddleware } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = Router();

router.use(authMiddleware);

/**
 * @openapi
 * /api/bardok/asignaturas:
 *   get:
 *     tags: [Bardok]
 *     summary: Lista todas las asignaturas
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de asignaturas }
 */
router.get('/asignaturas', bardokController.listarAsignaturas);

/**
 * @openapi
 * /api/bardok/asignaturas/{asignaturaId}/temas:
 *   get:
 *     tags: [Bardok]
 *     summary: Lista los temas de una asignatura
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: asignaturaId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Lista de temas }
 *       404: { description: Asignatura no encontrada }
 */
router.get('/asignaturas/:asignaturaId/temas', validateObjectId('asignaturaId'), bardokController.listarTemas);

/**
 * @openapi
 * /api/bardok/asignaturas/{asignaturaId}/temas/{temaNumero}:
 *   get:
 *     tags: [Bardok]
 *     summary: Obtiene el contenido de un tema
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: asignaturaId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: temaNumero
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Tema obtenido }
 *       404: { description: Tema no encontrado }
 */
router.get(
  '/asignaturas/:asignaturaId/temas/:temaNumero',
  validateObjectId('asignaturaId'),
  bardokController.obtenerTema
);

/**
 * @openapi
 * /api/bardok/asignaturas/{asignaturaId}/temas/{temaNumero}/subtemas:
 *   get:
 *     tags: [Bardok]
 *     summary: Lista los subtemas de un tema
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: asignaturaId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: temaNumero
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Lista de subtemas }
 *       404: { description: Tema no encontrado }
 */
router.get(
  '/asignaturas/:asignaturaId/temas/:temaNumero/subtemas',
  validateObjectId('asignaturaId'),
  bardokController.listarSubtemas
);

/**
 * @openapi
 * /api/bardok/asignaturas/{asignaturaId}/temas/{temaNumero}/subtemas/{subtemaNumero}:
 *   get:
 *     tags: [Bardok]
 *     summary: Obtiene el contenido y ejemplos de un subtema
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: asignaturaId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: temaNumero
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: subtemaNumero
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Subtema obtenido }
 *       404: { description: Subtema no encontrado }
 */
router.get(
  '/asignaturas/:asignaturaId/temas/:temaNumero/subtemas/:subtemaNumero',
  validateObjectId('asignaturaId'),
  bardokController.obtenerSubtema
);

module.exports = router;
