<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Único punto de contacto con la API REST de IngeBot.
 *
 * Todas las respuestas del backend tienen la forma
 * { success: bool, message: string, data: {...} }, así que aquí se desempaqueta
 * "data" y se convierte cualquier fallo en una excepción con el mensaje que
 * devolvió el servidor.
 */
class IngebotApi
{
    public function __construct(private ?string $token = null) {}

    /** Instancia autenticada con el token guardado en la sesión. */
    public static function conSesion(): self
    {
        return new self(session('ingebot.token'));
    }

    /* ---------------- Autenticación ---------------- */

    /**
     * El backend espera el número de control como contraseña y valida que el
     * correo corresponda a ese número de control.
     */
    public function login(string $email, string $password): array
    {
        return $this->peticion('post', '/api/auth/login', [
            'email'    => $email,
            'password' => $password,
        ], autenticada: false);
    }

    /* ---------------- BARDOK: catálogo ---------------- */

    /** Lista de asignaturas: [['_id' => '...', 'nombre' => '...'], ...] */
    public function asignaturas(): array
    {
        return $this->peticion('get', '/api/bardok/asignaturas')['asignaturas'] ?? [];
    }

    /** Temas de una asignatura, con número y título. */
    public function temas(string $asignaturaId): array
    {
        return $this->peticion('get', "/api/bardok/asignaturas/{$asignaturaId}/temas")['temas'] ?? [];
    }

    public function tema(string $asignaturaId, string $temaNumero): array
    {
        return $this->peticion('get', "/api/bardok/asignaturas/{$asignaturaId}/temas/{$temaNumero}")['tema'] ?? [];
    }

    public function subtemas(string $asignaturaId, string $temaNumero): array
    {
        return $this->peticion('get', "/api/bardok/asignaturas/{$asignaturaId}/temas/{$temaNumero}/subtemas")['subtemas'] ?? [];
    }

    /**
     * Subtema completo, con su texto y ejemplos. El listado de subtemas solo
     * trae número y título, así que el contenido hay que pedirlo aparte.
     */
    public function subtema(string $asignaturaId, string $temaNumero, string $subtemaNumero): array
    {
        return $this->peticion('get', "/api/bardok/asignaturas/{$asignaturaId}/temas/{$temaNumero}/subtemas/{$subtemaNumero}")['subtema'] ?? [];
    }

    /* ---------------- Conversaciones ---------------- */

    /**
     * Obtiene o crea la conversación del usuario para esa asignatura y modo.
     * El backend es idempotente cuando se envía asignaturaId, así que esta
     * llamada no duplica chats.
     */
    public function abrirChat(string $asignaturaId, string $modo, ?string $titulo = null): array
    {
        return $this->peticion('post', '/api/chats', array_filter([
            'mode'         => $this->modoApi($modo),
            'asignaturaId' => $asignaturaId,
            'title'        => $titulo,
        ]))['chat'] ?? [];
    }

    public function chat(string $sessionId): array
    {
        return $this->peticion('get', "/api/chats/{$sessionId}")['chat'] ?? [];
    }

    public function chatsDeUsuario(int $userId): array
    {
        return $this->peticion('get', "/api/chats/user/{$userId}")['chats'] ?? [];
    }

    public function agregarMensaje(string $sessionId, string $emisor, string $contenido, ?string $tema = null, ?string $subtema = null): array
    {
        return $this->peticion('post', "/api/chats/{$sessionId}/messages", array_filter([
            'sender'         => $emisor,     // 'user' | 'assistant'
            'content'        => $contenido,
            'topicNumber'    => $tema,
            'subtopicNumber' => $subtema,
        ], fn ($v) => $v !== null))['chat'] ?? [];
    }

    /* ---------------- LEVIA ---------------- */

    /**
     * LEVIA genera la respuesta y guarda ambos mensajes por su cuenta, así que
     * aquí no hay que registrar nada más.
     */
    public function levia(
        string $asignaturaId,
        string $mensaje,
        ?string $tema = null,
        ?string $subtema = null,
        ?string $contexto = null
    ): array {
        // El tema viaja para que la respuesta quede rotulada con su título al
        // recuperar el historial, igual que las de BARDOK. El contexto es el
        // material de apoyo: el backend lo pone en las instrucciones de
        // sistema, así que no se guarda como mensaje del estudiante.
        return $this->peticion('post', '/api/levia/chat', [
            'asignaturaId'    => $asignaturaId,
            'message'         => $mensaje,
            'topicNumber'     => $tema,
            'subtopicNumber'  => $subtema,
            'context'         => $contexto,
        ]);
    }

    /* ---------------- Utilidades ---------------- */

    /** El backend nombra el modo "bardock"; la interfaz usa "bardok". */
    public function modoApi(string $modo): string
    {
        return $modo === 'levia' ? 'levia' : 'bardock';
    }

    /** Conversión inversa, para pintar las burbujas con el color correcto. */
    public static function modoInterfaz(?string $modo): string
    {
        return $modo === 'levia' ? 'levia' : 'bardok';
    }

    /** Slug legible para las URLs, a partir del nombre de la asignatura. */
    public static function slug(string $nombre): string
    {
        return Str::slug($nombre);
    }

    public function disponible(): bool
    {
        try {
            return Http::timeout(4)->get($this->base() . '/health')->successful();
        } catch (\Throwable $e) {
            return false;
        }
    }

    private function base(): string
    {
        return rtrim(config('ingebot.api.url'), '/');
    }

    private function cliente(bool $autenticada): PendingRequest
    {
        $cliente = Http::timeout(config('ingebot.api.timeout'))
            ->acceptJson()
            ->asJson();

        if ($autenticada) {
            if (! $this->token) {
                throw new RuntimeException('Tu sesión expiró. Vuelve a iniciar sesión.');
            }
            $cliente = $cliente->withToken($this->token);
        }

        return $cliente;
    }

    private function peticion(string $metodo, string $ruta, array $cuerpo = [], bool $autenticada = true): array
    {
        try {
            $respuesta = $this->cliente($autenticada)->{$metodo}($this->base() . $ruta, $cuerpo);
        } catch (\Illuminate\Http\Client\ConnectionException $e) {
            Log::error('IngebotApi sin conexión', ['ruta' => $ruta, 'mensaje' => $e->getMessage()]);
            throw new RuntimeException('No se pudo conectar con el servidor de IngeBot. Verifica que la API esté encendida.');
        }

        $json = $respuesta->json() ?? [];

        if (! $respuesta->successful() || ($json['success'] ?? false) !== true) {
            $mensaje = $json['message'] ?? 'La API respondió con un error inesperado.';
            Log::warning('IngebotApi error', ['ruta' => $ruta, 'estado' => $respuesta->status(), 'mensaje' => $mensaje]);
            throw new RuntimeException($mensaje, $respuesta->status());
        }

        return $json['data'] ?? [];
    }
}
