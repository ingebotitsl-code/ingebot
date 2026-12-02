const { Router } = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { loginRateLimiter } = require('../middleware/rateLimiter');

const router = Router();

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Inicia sesión con correo institucional y número de control
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: 222310264@itslerdo.edu.mx
 *               password:
 *                 type: string
 *                 description: Número de control del alumno
 *                 example: "222310264"
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RespuestaExito'
 *       401:
 *         description: Credenciales inválidas
 *       403:
 *         description: Alumno no vigente
 *       404:
 *         description: Alumno no existe
 */
router.post(
  '/login',
  loginRateLimiter,
  [
    body('email').isEmail().withMessage('Debes proporcionar un correo institucional válido'),
    body('password').notEmpty().withMessage('La contraseña (número de control) es obligatoria'),
  ],
  validate,
  authController.login
);

module.exports = router;
