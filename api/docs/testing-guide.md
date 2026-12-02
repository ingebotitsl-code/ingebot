# Guía de pruebas — TutorIA ITSL Backend

> Todas las pruebas asumen el servidor corriendo en `http://localhost:3000`
> y que ya ejecutaste `node src/scripts/createIndexes.js` una vez.
>
> Reemplaza `<TOKEN>` por el JWT obtenido en la PRUEBA 2, y `<ASIGNATURA_ID>`
> por un `_id` real obtenido en la PRUEBA 4.

---

## PRUEBA 1 — Health

**Método:** `GET`
**URL:** `http://localhost:3000/health`
**Auth:** ninguna

```bash
curl http://localhost:3000/health
```

**Respuesta esperada (200):**
```json
{ "success": true, "message": "TutorIA ITSL backend operativo", "data": { "timestamp": "..." } }
```

---

## PRUEBA 2 — Login del usuario actual

**Método:** `POST`
**URL:** `http://localhost:3000/api/auth/login`
**Headers:** `Content-Type: application/json`
**Body:**
```json
{ "email": "222310264@itslerdo.edu.mx", "password": "222310264" }
```

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"222310264@itslerdo.edu.mx","password":"222310264"}'
```

**Respuesta esperada (200):**
```json
{
  "success": true,
  "message": "Inicio de sesión exitoso",
  "data": {
    "usuario": {
      "id": 1,
      "username": "CRISTOPHER ENRIQUE D SAMPER ZAMARRIPA",
      "email": "222310264@itslerdo.edu.mx",
      "numero_control": "222310264",
      "is_active": 1,
      "created_at": "...",
      "last_login_at": "..."
    },
    "alumno": {
      "carrera": "INGENIERÍA EN SISTEMAS COMPUTACIONALES",
      "sistemaEscolar": "presencial"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```
Confirma: **no** aparece `password_hash`, **no** aparece ningún token institucional.

**Variantes de error:**
- Contraseña incorrecta (usuario ya existente) → `401 CREDENCIALES_INVALIDAS`
- Correo que no coincide con `numero_control@itslerdo.edu.mx` → `401 CREDENCIALES_INVALIDAS`
- Número de control que la API institucional no reconoce → `404 ALUMNO_NO_EXISTE`
- Número de control con `activo = 0` → `403 ALUMNO_NO_VIGENTE` (ver PRUEBA 12)

---

## PRUEBA 3 — Usuario

**Método:** `GET`
**URL:** `http://localhost:3000/api/users/1`
**Headers:** `Authorization: Bearer <TOKEN>`

```bash
curl http://localhost:3000/api/users/1 -H "Authorization: Bearer <TOKEN>"
```

**Respuesta esperada (200):** datos públicos del usuario (sin `password_hash`).
**Con otro id que no sea el propio (ej. `/api/users/2`):** `403 ACCESO_NO_AUTORIZADO`.

---

## PRUEBA 4 — Asignaturas

**Método:** `GET`
**URL:** `http://localhost:3000/api/bardok/asignaturas`
**Headers:** `Authorization: Bearer <TOKEN>`

```bash
curl http://localhost:3000/api/bardok/asignaturas -H "Authorization: Bearer <TOKEN>"
```

**Respuesta esperada (200):** lista de `{ _id, nombre }`. Toma un `_id` real
de aquí para usarlo como `<ASIGNATURA_ID>` en las pruebas siguientes.

---

## PRUEBA 5 — Temas

```bash
curl http://localhost:3000/api/bardok/asignaturas/<ASIGNATURA_ID>/temas \
  -H "Authorization: Bearer <TOKEN>"
```

**Respuesta esperada (200):** lista de `{ numero, titulo }`.
Con un `asignaturaId` que no existe → `404 ASIGNATURA_NO_ENCONTRADA`.
Con un `asignaturaId` mal formado (no ObjectId) → `400 ID_INVALIDO`.

---

## PRUEBA 6 — Subtemas

```bash
curl http://localhost:3000/api/bardok/asignaturas/<ASIGNATURA_ID>/temas/1/subtemas \
  -H "Authorization: Bearer <TOKEN>"
```

**Respuesta esperada (200):** lista de `{ numero, titulo }` de los subtemas del tema `1`.
Con un tema que no existe → `404 TEMA_NO_ENCONTRADO`.

También puedes obtener el contenido completo de un subtema:
```bash
curl http://localhost:3000/api/bardok/asignaturas/<ASIGNATURA_ID>/temas/1/subtemas/1.1 \
  -H "Authorization: Bearer <TOKEN>"
```

---

## PRUEBA 7 — Crear/obtener conversación Levia

**Método:** `POST`
**URL:** `http://localhost:3000/api/levia/chat`
**Headers:** `Authorization: Bearer <TOKEN>`, `Content-Type: application/json`
**Body:**
```json
{ "asignaturaId": "<ASIGNATURA_ID>", "message": "¿Qué es una derivada?" }
```

```bash
curl -X POST http://localhost:3000/api/levia/chat \
  -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" \
  -d '{"asignaturaId":"<ASIGNATURA_ID>","message":"¿Qué es una derivada?"}'
```

**Respuesta esperada (200):**
```json
{
  "success": true,
  "message": "Respuesta de Levia generada correctamente",
  "data": { "sessionId": "uuid-...", "title": "¿Qué es una derivada?", "respuesta": "..." }
}
```
> Si `CLAUDE_API_KEY` todavía no está configurada, esta prueba devolverá
> `500 CLAUDE_NO_CONFIGURADO` en el paso de generar la respuesta — es
> esperado hasta que agregues la API key (ver README, sección 11).

Guarda el `sessionId` devuelto para las pruebas 8, 10 y 11.

---

## PRUEBA 8 — Intentar crear una segunda conversación Levia de la misma asignatura

Repite exactamente la misma petición de la PRUEBA 7 (mismo `asignaturaId`,
cualquier mensaje nuevo):

```bash
curl -X POST http://localhost:3000/api/levia/chat \
  -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" \
  -d '{"asignaturaId":"<ASIGNATURA_ID>","message":"¿Y la integral?"}'
```

**Resultado esperado:** el `sessionId` devuelto es **idéntico** al de la
PRUEBA 7 — no se crea una segunda conversación; el mensaje nuevo se agrega
a la misma. El `title` **no cambia** (sigue siendo el del primer mensaje).
Esto está garantizado tanto a nivel de aplicación (`leviaService.
obtenerOCrearConversacion`) como a nivel de base de datos (índice único
parcial `uniq_levia_por_usuario_y_asignatura` en `chat_history`).

---

## PRUEBA 9 — Conversación Levia en otra asignatura

```bash
curl -X POST http://localhost:3000/api/levia/chat \
  -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" \
  -d '{"asignaturaId":"<OTRA_ASIGNATURA_ID>","message":"¿Qué es la POO?"}'
```

**Resultado esperado:** se crea una conversación **nueva**, con un
`sessionId` distinto al de las pruebas 7 y 8 — un usuario puede tener una
conversación de Levia por cada asignatura, nunca dos en la misma.

---

## PRUEBA 10 — Historial

**Método:** `GET`
**URL:** `http://localhost:3000/api/chats/user/1`
**Headers:** `Authorization: Bearer <TOKEN>`

```bash
curl http://localhost:3000/api/chats/user/1 -H "Authorization: Bearer <TOKEN>"
```

**Respuesta esperada (200):** lista de las conversaciones del usuario 1
(las creadas en las pruebas 7 y 9), sin conversaciones de otros usuarios.
Con otro `userId` que no sea el propio → `403 ACCESO_NO_AUTORIZADO`.

Para ver una conversación completa:
```bash
curl http://localhost:3000/api/chats/<sessionId> -H "Authorization: Bearer <TOKEN>"
```
Con el `sessionId` de otro usuario → `404 CHAT_NO_ENCONTRADO`.

---

## PRUEBA 11 — Continuidad

Envía un segundo mensaje a la misma conversación de Levia de la PRUEBA 7/8
(mismo `asignaturaId`) haciendo referencia a algo dicho antes, por ejemplo:

```bash
curl -X POST http://localhost:3000/api/levia/chat \
  -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" \
  -d '{"asignaturaId":"<ASIGNATURA_ID>","message":"¿Puedes dar un ejemplo de lo que acabas de explicar?"}'
```

**Resultado esperado:** la respuesta de Claude hace sentido en el contexto
de la conversación previa, porque `leviaService` envía los últimos 12
mensajes de esa conversación (y el `summary`, si ya existe) como contexto.
Puedes confirmarlo revisando `GET /api/chats/<sessionId>`: el arreglo
`messages` debe contener todos los mensajes anteriores, en orden.

---

## PRUEBA 12 — Usuario no vigente (limpieza de datos)

Esta prueba requiere un alumno cuyo número de control la API institucional
reporte con `activo: 0`. Pasos sugeridos:

1. Con un usuario que **ya tenga cuenta en el sistema** (haya iniciado
   sesión antes, con datos en `users` y al menos una conversación en
   `chat_history`), confirma su estado actual:
   ```bash
   node src/scripts/testItslAlumno.js <numero_control_no_vigente>
   ```
   Debe mostrar `Vigente: NO`.

2. Intenta iniciar sesión con ese alumno:
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"<numero_control_no_vigente>@itslerdo.edu.mx","password":"<numero_control_no_vigente>"}'
   ```

3. **Respuesta esperada (403):**
   ```json
   { "success": false, "message": "El alumno no se encuentra vigente", "error": "ALUMNO_NO_VIGENTE" }
   ```

4. **Verificación de la limpieza** (consulta directa a las bases, fuera de
   la API, solo para confirmar el resultado):
   ```sql
   -- MySQL: no debe devolver filas
   SELECT * FROM tutoria.users WHERE numero_control = '<numero_control_no_vigente>';
   ```
   ```javascript
   // mongosh: no debe devolver documentos
   use ChatBot
   db.chat_history.find({ user_id: <id_que_tenia_el_usuario> })
   ```
   ```javascript
   // mongosh: asignaturas debe seguir intacta (no se ve afectada)
   db.asignaturas.countDocuments()
   ```

**Caso negativo (no debe borrar nada):** si detienes tu conexión a internet
o usas un `ITSL_API_TOKEN` inválido antes de repetir el login, la respuesta
debe ser `500`/`502` (`ITSL_API_NO_CONFIGURADA` / `ITSL_API_NO_DISPONIBLE` /
`ITSL_RESPUESTA_INESPERADA`), y el usuario **debe seguir existiendo** tanto
en MySQL como sus conversaciones en MongoDB.

---

## Colección Postman / Thunder Client (resumen por endpoint)

| # | Método | URL | Auth | Body |
|---|---|---|---|---|
| 1 | GET | `/health` | No | — |
| 2 | POST | `/api/auth/login` | No | `{ email, password }` |
| 3 | GET | `/api/users/:id` | Bearer | — |
| 4 | POST | `/api/chats` | Bearer | `{ mode, title? }` |
| 5 | GET | `/api/chats/user/:userId` | Bearer | — |
| 6 | GET | `/api/chats/:sessionId` | Bearer | — |
| 7 | POST | `/api/chats/:sessionId/messages` | Bearer | `{ sender, content, topicNumber?, subtopicNumber? }` |
| 8 | POST | `/api/levia/chat` | Bearer | `{ asignaturaId, message }` |
| 9 | GET | `/api/bardok/asignaturas` | Bearer | — |
| 10 | GET | `/api/bardok/asignaturas/:asignaturaId/temas` | Bearer | — |
| 11 | GET | `/api/bardok/asignaturas/:asignaturaId/temas/:temaNumero` | Bearer | — |
| 12 | GET | `/api/bardok/asignaturas/:asignaturaId/temas/:temaNumero/subtemas` | Bearer | — |
| 13 | GET | `/api/bardok/asignaturas/:asignaturaId/temas/:temaNumero/subtemas/:subtemaNumero` | Bearer | — |

Para Postman/Thunder Client: crea una variable de entorno `token` con el
JWT devuelto en la PRUEBA 2, y usa `Authorization: Bearer {{token}}` en
cada request protegida. La documentación interactiva completa (con
esquemas de request/response) está disponible en vivo en
`http://localhost:3000/api-docs` una vez que el servidor está corriendo.

---

## Errores comunes

| Situación | Código | error |
|---|---|---|
| No se envía `Authorization` header | 401 | `TOKEN_REQUERIDO` |
| Token expirado | 401 | `TOKEN_EXPIRADO` |
| Token con firma inválida | 401 | `TOKEN_INVALIDO` |
| Correo no coincide con el generado a partir del numero_control | 401 | `CREDENCIALES_INVALIDAS` |
| Faltan `ITSL_ALUMNO_API_URL` / `ITSL_API_TOKEN` en `.env` | 500 | `ITSL_API_NO_CONFIGURADA` |
| Falta `ITSL_EMAIL_DOMAIN` en `.env` | 500 | `ITSL_EMAIL_DOMAIN_NO_CONFIGURADO` |
| La API institucional no responde (red/timeout) | 502 | `ITSL_API_NO_DISPONIBLE` |
| Respuesta de la API institucional con formato inesperado | 502 | `ITSL_RESPUESTA_INESPERADA` |
| Claude no configurado | 500 | `CLAUDE_NO_CONFIGURADO` |
| ID de MongoDB inválido en la URL | 400 | `ID_INVALIDO` |
| Body inválido | 422 | `VALIDACION_FALLIDA` |
| Demasiados intentos de login | 429 | `DEMASIADOS_INTENTOS` |
