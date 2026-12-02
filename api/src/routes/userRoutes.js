const { Router } = require('express');
const userController = require('../controllers/userController');
const { authMiddleware, verifySameUser } = require('../middleware/authMiddleware');

const router = Router();

/**
 * @openapi
 * /api/users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Obtiene la información pública de un usuario (solo el propio usuario autenticado)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Usuario obtenido correctamente }
 *       403: { description: Intento de acceder a otro usuario }
 *       404: { description: Usuario no encontrado }
 */
router.get('/:id', authMiddleware, verifySameUser('id'), userController.getById);

module.exports = router;
