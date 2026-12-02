# TutorIA ITSL — Backend

Backend REST API para **TutorIA ITSL**, un chatbot académico para estudiantes
del Instituto Tecnológico Superior de Lerdo, con dos modos: **Levia**
(tutor generativo con Claude) y **Bardok** (navegación de contenido
académico). Este backend es consumido por un frontend en **Laravel/PHP**
desarrollado por otro integrante del equipo; este repositorio **no incluye
frontend**.

```
Laravel (frontend)
        │  HTTP REST + JWT
        ▼
Node.js + Express (este backend)
        │
        ├── MySQL (tutoria.users)
        ├── MongoDB (ChatBot.asignaturas, ChatBot.chat_history)
        ├── API institucional ITSL (validación de alumnos)
        └── Claude (motor generativo de Levia)
```

## 1. Requisitos

- Node.js >= 18 (probado con v26.2.0)
- MySQL con la base `tutoria` y la tabla `users` ya existentes
- MongoDB con la base `ChatBot` y las colecciones `asignaturas` y
  `chat_history` ya existentes
- Acceso a la API institucional del ITSL (para producción; en desarrollo
  puede no estar disponible fuera de la red de la universidad)
- (Opcional por ahora) una API key de Anthropic/Claude

## 2. Instalación

```bash
git clone <tu-repositorio>
cd tutoria-itsl-backend
npm install
```

## 3. Configuración de `.env`

```bash
cp .env.example .env
```

Completa los valores reales (nunca subas `.env` a Git):

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (default 3000) |
| `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` | Conexión a MySQL |
| `MONGODB_URI`, `MONGODB_DATABASE` | Conexión a MongoDB |
| `ITSL_ALUMNO_API_URL`, `ITSL_API_TOKEN` | API institucional de alumnos |
| `ITSL_EMAIL_DOMAIN` | Dominio institucional usado para construir el correo a partir del número de control |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Firma y expiración de los JWT |
| `CLAUDE_API_KEY`, `CLAUDE_MODEL` | Integración con Claude (Levia) |
| `FRONTEND_URL` | Origen permitido por CORS (URL del Laravel) |

## 4. Preparar la base de datos (una sola vez)

Este backend **nunca borra ni reinicializa tus bases de datos** al arrancar.
El único paso de "migración" necesario es crear el índice único parcial que
garantiza una sola conversación de Levia por usuario y asignatura:

```bash
node src/scripts/createIndexes.js
```

Esto **solo agrega** un índice a `chat_history`; no modifica ni borra
documentos existentes.

## 5. Ejecutar el proyecto

**Desarrollo** (con recarga automática):
```bash
npm run dev
```

**Producción:**
```bash
npm start
```

El servidor valida la conexión a MySQL y MongoDB antes de aceptar tráfico.
Verifica que esté vivo con:
```bash
curl http://localhost:3000/health
```

## 6. Documentación interactiva (Swagger)

Con el servidor corriendo, abre:
```
http://localhost:3000/api-docs
```

## 7. Estructura de carpetas

```
src/
  app.js               # Instancia de Express, middlewares, montaje de rutas
  server.js            # Arranque del servidor + conexión a BDs + apagado ordenado
  config/              # Conexión MySQL, conexión MongoDB, Swagger
  models/
    mysql/User.js      # Documentación de la tabla users (no ORM)
    mongo/*.js         # Esquemas Mongoose de asignaturas y chat_history
  repositories/        # Acceso a datos (SQL parametrizado / consultas Mongoose)
  services/            # Lógica de negocio (auth, itsl, claude, levia, bardok, chats, cleanup)
  controllers/         # Traducen HTTP <-> servicios
  routes/               # Definición de endpoints + anotaciones Swagger
  middleware/           # JWT, validación, rate limiting, manejo de errores
  scripts/              # Scripts de migración explícitos (índices)
docs/
  testing-guide.md      # Guía de pruebas (Postman/curl/Thunder Client)
```

## 8. Conexión MySQL

Pool de conexiones (`src/config/mysql.js`) con `mysql2/promise`, consultas
siempre parametrizadas (placeholders con nombre). La tabla `users` **no se
modifica** respecto a su estructura original.

## 9. Conexión MongoDB

Mongoose (`src/config/mongodb.js`), con `autoIndex: false`: los índices se
gestionan explícitamente con `src/scripts/createIndexes.js`, nunca de forma
automática al conectar. Las colecciones `asignaturas` y `chat_history`
mantienen sus nombres y estructura originales; el único campo nuevo es
`chat_history.asignatura_id` (opcional, retrocompatible).

## 10. API institucional del ITSL

`src/services/itslAlumnoService.js` aísla la llamada HTTP
(`llamarApiAlumno`) de la interpretación de la respuesta
(`interpretarRespuestaAlumno`).

**Respuesta real confirmada de la API:**
```json
{
  "status": "OK",
  "length": 1,
  "data": [
    {
      "numeroControl": "222310264",
      "nombreAlumno": "CRISTOPHER ENRIQUE D SAMPER ZAMARRIPA",
      "carrera": "INGENIERÍA EN SISTEMAS COMPUTACIONALES",
      "activo": 1,
      "sistemaEscolar": "presencial"
    }
  ]
}
```

- `encontrado` = `status === "OK"` && `length > 0` && `data[0]` existe.
- `vigente` = `data[0].activo === 1` (`activo === 0` ⇒ no vigente).
- Si `activo` no es exactamente `0` ni `1`, o la forma de la respuesta no
  coincide con lo esperado, se lanza `502 ITSL_RESPUESTA_INESPERADA` — nunca
  se interpreta como "no vigente" por un problema de formato.

**➡️ Si en el futuro la API institucional cambia su formato de respuesta, el
ÚNICO archivo/función que debes modificar es `interpretarRespuestaAlumno()`
dentro de `src/services/itslAlumnoService.js`.** El resto del backend
consume siempre el resultado ya normalizado
`{ encontrado, vigente, numeroControl, nombreAlumno, carrera, sistemaEscolar }`.

**Correo institucional:** la API no devuelve correo. El backend lo
construye con `src/utils/institucional.js`
(`generarCorreoInstitucional(numeroControl)`), usando `ITSL_EMAIL_DOMAIN`
del `.env` (nunca hardcodeado). En el login, el correo enviado por el
cliente debe coincidir exactamente con el correo generado a partir del
`numeroControl` (= password); si no coincide, se rechaza con
`401 CREDENCIALES_INVALIDAS`, evitando que alguien use el número de control
de otro alumno con un correo arbitrario.

**Probar la API institucional de forma aislada (sin exponer el token):**
```bash
node src/scripts/testItslAlumno.js 222310264
```

## 11. Claude (Levia)

`src/services/claudeService.js` es el único punto que llama al SDK oficial
de Anthropic. Mientras `CLAUDE_API_KEY` no esté configurada, cualquier
intento de usar Levia responde `500 CLAUDE_NO_CONFIGURADO` (nunca se simula
una respuesta falsa). Para activarlo:

1. Obtén una API key en Anthropic.
2. Colócala en `.env` como `CLAUDE_API_KEY`.
3. Define `CLAUDE_MODEL` (por ejemplo `claude-sonnet-4-6` o el modelo vigente que prefieras).
4. Reinicia el servidor. No se requiere ningún otro cambio de código.

**Estrategia de contexto/tokens** (en `leviaService.js`): se envían los
últimos 12 mensajes de la conversación, más un `summary` (resumen generado
por Claude) cuando la conversación es más larga que eso. El resumen se
regenera solo cada 10 mensajes adicionales fuera de la ventana reciente,
para no encarecer la conversación con llamadas extra innecesarias. El
historial completo siempre se conserva en MongoDB; esta estrategia solo
decide qué se envía como contexto a Claude.

## 12. Autenticación

Login: `POST /api/auth/login` con `email` + `password` (el password es el
número de control). Ver el detalle completo de la lógica y todos los casos
en `docs/testing-guide.md`.

JWT: Laravel debe enviar el token en cada petición protegida como:
```
Authorization: Bearer <token>
```
El payload del JWT contiene únicamente `{ id, email, numero_control }` —
nunca `password_hash` ni secretos.

## 13. Eliminación de usuarios no vigentes

Cuando el login detecta, mediante una respuesta **explícita** de la API
institucional (`vigente === false`, no una respuesta ambigua), que un
alumno ya no está vigente:

1. Se eliminan **todos** sus documentos de `chat_history` en MongoDB
   (`user_id` coincidente).
2. Se elimina su registro de `users` en MySQL.
3. **Nunca** se elimina nada de `asignaturas` (es información académica
   compartida, no pertenece a un usuario).

Esta limpieza vive en `src/services/userCleanupService.js`. MySQL y MongoDB
son bases de datos independientes: **no existe una transacción ACID única
entre ambas**. Por eso el servicio borra primero MongoDB y, solo si eso
tiene éxito, borra MySQL — así nunca queda un usuario "fantasma" en MySQL
sin la posibilidad de reintentar la limpieza de su historial.

**Nunca se borra nada** por timeouts, errores de red, caída del servicio o
respuestas ambiguas de la API institucional — en esos casos el login
simplemente se rechaza con un error de servicio (502/500), sin tocar datos.

## 14. Endpoints

| Método | Ruta | Protegido | Descripción |
|---|---|---|---|
| POST | `/api/auth/login` | No | Login (email + numero_control) |
| GET | `/api/users/:id` | JWT (propio) | Datos públicos del usuario |
| POST | `/api/chats` | JWT | Crear conversación (Bardok) |
| GET | `/api/chats/user/:userId` | JWT (propio) | Listar conversaciones del usuario |
| GET | `/api/chats/:sessionId` | JWT (dueño) | Obtener una conversación |
| POST | `/api/chats/:sessionId/messages` | JWT (dueño) | Agregar mensaje a una conversación |
| POST | `/api/levia/chat` | JWT | Enviar mensaje a Levia (busca/crea conversación por asignatura) |
| GET | `/api/bardok/asignaturas` | JWT | Listar asignaturas |
| GET | `/api/bardok/asignaturas/:asignaturaId/temas` | JWT | Listar temas |
| GET | `/api/bardok/asignaturas/:asignaturaId/temas/:temaNumero` | JWT | Contenido de un tema |
| GET | `/api/bardok/asignaturas/:asignaturaId/temas/:temaNumero/subtemas` | JWT | Listar subtemas |
| GET | `/api/bardok/asignaturas/:asignaturaId/temas/:temaNumero/subtemas/:subtemaNumero` | JWT | Contenido y ejemplos de un subtema |
| GET | `/health` | No | Estado del servidor |

Todas las respuestas siguen el formato:
```json
{ "success": true, "message": "...", "data": {} }
```
o, en error:
```json
{ "success": false, "message": "...", "error": "CODIGO_ERROR" }
```

## 15. Pruebas

Ver `docs/testing-guide.md` para ejemplos completos (Postman/Thunder
Client/curl) de cada endpoint y caso de prueba, incluyendo:
login correcto, contraseña incorrecta, alumno no existente, alumno no
vigente (con limpieza de datos), alumno nuevo, una sola conversación de
Levia por asignatura, continuidad de Levia, navegación de Bardok, y acceso
no autorizado a chats de otro usuario.

## 16. Errores comunes

| Situación | Código | error |
|---|---|---|
| Falta `Authorization` header | 401 | `TOKEN_REQUERIDO` |
| Token expirado | 401 | `TOKEN_EXPIRADO` |
| `.env` incompleto para ITSL | 500 | `ITSL_API_NO_CONFIGURADA` |
| API institucional no disponible (red/timeout) | 502 | `ITSL_API_NO_DISPONIBLE` |
| Respuesta de la API institucional con formato inesperado | 502 | `ITSL_RESPUESTA_INESPERADA` |
| Alumno no vigente (confirmado) | 403 | `ALUMNO_NO_VIGENTE` |
| Claude no configurado | 500 | `CLAUDE_NO_CONFIGURADO` |
| ID de MongoDB inválido en la URL | 400 | `ID_INVALIDO` |
| Demasiados intentos de login | 429 | `DEMASIADOS_INTENTOS` |

## 17. Seguridad implementada

- bcrypt para contraseñas (nunca texto plano).
- JWT sin datos sensibles en el payload.
- `helmet` + CORS restringido a `FRONTEND_URL`.
- Rate limiting en `/api/auth/login` (10 intentos / 15 min por IP).
- Validación de entrada con `express-validator` en todas las rutas que reciben body.
- Validación de `ObjectId` de MongoDB antes de consultar.
- Consultas SQL parametrizadas (sin concatenación de strings).
- El `userId`/`sessionId` de cada recurso protegido siempre se valida contra
  el JWT, nunca se confía en el valor enviado por el cliente.
- Manejo centralizado de errores; nunca se exponen `password_hash`, el JWT
  secret, el token institucional ni la API key de Claude en ninguna respuesta.
