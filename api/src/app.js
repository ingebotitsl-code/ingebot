const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();

// --- Seguridad y middlewares globales ---
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// --- Ruta de salud (útil para verificar que el servidor está vivo) ---
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TutorIA ITSL backend operativo',
    data: { timestamp: new Date().toISOString() },
  });
});

// --- Rutas de la API ---
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/chats', require('./routes/chatRoutes'));
app.use('/api/levia', require('./routes/leviaRoutes'));
app.use('/api/bardok', require('./routes/bardokRoutes'));

// --- Documentación Swagger / OpenAPI ---
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// --- 404 para rutas no encontradas ---
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    error: 'NOT_FOUND',
  });
});

// --- Manejador centralizado de errores (SIEMPRE al final) ---
app.use(require('./middleware/errorHandler'));

module.exports = app;
