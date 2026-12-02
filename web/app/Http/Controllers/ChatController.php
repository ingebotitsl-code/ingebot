<?php

namespace App\Http\Controllers;

use App\Services\Bardok;
use App\Services\IngebotApi;
use App\Services\Perfil;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class ChatController extends Controller
{
    private const SIN_DATOS = 'No cuento con esa información en mi base de datos. Activa a LEVIA para complementar tu solicitud y vuelve a preguntar.';

    public function bienvenida()
    {
        $api = IngebotApi::conSesion();

        try {
            $asignaturas = $this->asignaturas($api);
        } catch (RuntimeException $e) {
            return view('chat.bienvenida', [
                'asignaturas' => [],
                'aviso'       => $e->getMessage(),
                'perfil'      => Perfil::paraVista(),
                'tema'        => Perfil::paraVista()['tema'],
            ]);
        }

        return view('chat.bienvenida', [
            'asignaturas' => $asignaturas,
            'aviso'       => null,
            'perfil'      => Perfil::paraVista(),
            'tema'        => Perfil::paraVista()['tema'],
        ]);
    }

    public function mostrar(Request $request, string $materia, Bardok $bardok)
    {
        $api = IngebotApi::conSesion();

        // ?recargar=1 descarta el catálogo en caché. Sirve cuando se acaba de
        // cargar contenido nuevo en la base y la interfaz sigue mostrando el
        // anterior, sin tener que esperar a que expire ni limpiar a mano.
        if ($request->boolean('recargar')) {
            $this->olvidarCatalogo($api);
        }
        $perfil = Perfil::paraVista();
        $modo = $perfil['modo'];

        $asignatura = $this->buscarAsignatura($api, $materia);

        if (! $asignatura) {
            return redirect()->route('bienvenida')
                ->with('estado', 'Esa materia no está disponible en el catálogo.');
        }

        // El backend es idempotente: devuelve la conversación existente del
        // usuario para esa asignatura y modo, o la crea si es la primera vez.
        $chat = $api->abrirChat($asignatura['id'], $modo, $asignatura['nombre']);

        $request->session()->put("ingebot.sesiones.{$materia}.{$modo}", $chat['session_id'] ?? null);

        $temas = $this->arbol($bardok, $asignatura);

        return view('chat.mostrar', [
            'asignatura'    => $asignatura,
            'materiaActual' => $materia,
            'mensajes'      => $this->conTituloDeTema($this->historial($api, $asignatura), $temas),
            'modo'          => $modo,
            'asignaturas'   => $this->asignaturas($api),
            'resumen'       => $this->resumen($api),
            'rutaMensaje'   => route('chat.enviar', $materia),
            // El selector de temas solo tiene sentido al abrir una materia sin
            // conversación previa; si ya hay historial, el estudiante retoma.
            'temas'         => $temas,
            'perfil'        => $perfil,
            'tema'          => $perfil['tema'],
        ]);
    }

    /**
     * Un mensaje del estudiante. BARDOK resuelve desde el catálogo y registra
     * ambos mensajes; LEVIA delega en la API, que genera la respuesta y la
     * guarda por su cuenta.
     */
    public function enviar(Request $request, string $materia, Bardok $bardok)
    {
        $datos = $request->validate([
            'contenido' => ['required', 'string', 'max:2000'],
            'modo'      => ['required', 'in:bardok,levia'],
            'tema'      => ['nullable', 'string', 'max:10'],
            'subtema'   => ['nullable', 'string', 'max:10'],
        ]);

        $api = IngebotApi::conSesion();
        $asignatura = $this->buscarAsignatura($api, $materia);

        if (! $asignatura) {
            return response()->json(['message' => 'Materia no encontrada.'], 404);
        }

        // Elegir un subtema del selector es pedir el contenido del temario,
        // así que la respuesta viene de la base curada aunque el estudiante
        // tenga LEVIA activo. La elección de modo vuelve a aplicarse en las
        // preguntas que escriba después.
        if (! empty($datos['subtema'])) {
            $datos['modo'] = 'bardok';
        }

        try {
            if ($datos['modo'] === 'levia') {
                // El material de apoyo viaja en su propio campo: lo que se
                // guarda como mensaje del estudiante es su pregunta literal.
                $contexto = $this->contextoLevia($request, $datos, $bardok, $asignatura);

                $elegido = $request->session()->get("ingebot.subtema.{$materia}");

                $respuesta = $api->levia(
                    $asignatura['id'],
                    trim($datos['contenido']),
                    $elegido['tema'] ?? null,
                    $elegido['subtema'] ?? null,
                    $contexto
                );

                // LEVIA guarda su propia conversación en el servidor; la
                // interfaz solo necesita el texto generado.
                if (isset($respuesta['sessionId'])) {
                    $request->session()->put("ingebot.sesiones.{$materia}.levia", $respuesta['sessionId']);
                }

                return response()->json([
                    'contenido' => $respuesta['respuesta'] ?? '',
                    'modo'      => 'levia',
                    'tema'      => $bardok->tituloDelTema($asignatura['id'], $elegido['tema'] ?? null),
                ]);
            }

            if (! empty($datos['subtema'])) {
                $request->session()->put("ingebot.subtema.{$materia}", [
                    'tema'    => $datos['tema'] ?? null,
                    'subtema' => $datos['subtema'],
                ]);
            }

            $sessionId = $this->sessionId($request, $api, $asignatura, $materia, 'bardok');

            $api->agregarMensaje($sessionId, 'user', $datos['contenido']);

            // Si viene de los globos del selector, la respuesta es exacta: no
            // hace falta buscar por palabras clave.
            $encontrado = ! empty($datos['tema'])
                ? $bardok->porNumero($asignatura['id'], $datos['tema'], $datos['subtema'] ?? null)
                : $bardok->responder($asignatura['id'], $datos['contenido']);
            $contenido = $encontrado['contenido'] ?? self::SIN_DATOS;

            $api->agregarMensaje(
                $sessionId,
                'assistant',
                $contenido,
                $encontrado['tema'] ?? null,
                $encontrado['subtema'] ?? null
            );

            return response()->json([
                'contenido' => $contenido,
                'modo'      => 'bardok',
                'tema'      => $encontrado['tema_titulo'] ?? null,
            ]);
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 502);
        }
    }

    public function cambiarModo(Request $request)
    {
        $datos = $request->validate(['modo' => ['required', 'in:bardok,levia']]);

        $this->actualizarPerfil($request, ['modo_preferido' => $datos['modo']]);

        return response()->json(['modo' => $datos['modo']]);
    }

    public function cambiarTema(Request $request)
    {
        $datos = $request->validate(['tema' => ['required', 'in:light,dark']]);

        $this->actualizarPerfil($request, ['tema' => $datos['tema']]);

        return response()->json(['tema' => $datos['tema']]);
    }

    /**
     * El historial vive en MongoDB y la API todavía no expone borrado, así que
     * aquí solo se limpia la referencia local a las sesiones abiertas.
     */
    public function vaciar(Request $request)
    {
        $request->session()->forget('ingebot.sesiones');

        return back()->with('estado', 'Se cerraron tus conversaciones en este dispositivo. El historial completo sigue guardado en el servidor.');
    }

    /* ---------------- Apoyos ---------------- */

    /** Catálogo de asignaturas con slug, cacheado por su poca variación. */
    private function asignaturas(IngebotApi $api): array
    {
        return Cache::remember(
            'ingebot:asignaturas',
            now()->addMinutes((int) config('ingebot.cache_catalogo', 30)),
            function () use ($api) {
                return collect($api->asignaturas())
                    ->map(fn ($a) => [
                        'id'     => (string) ($a['_id'] ?? ''),
                        'nombre' => $a['nombre'] ?? 'Sin nombre',
                        'slug'   => IngebotApi::slug($a['nombre'] ?? ''),
                    ])
                    ->filter(fn ($a) => $a['id'] !== '')
                    ->values()
                    ->all();
            }
        );
    }

    /**
     * Si dos asignaturas comparten el mismo slug, por ejemplo porque quedó un
     * documento duplicado en la base, se elige la que tenga más temas: es la
     * que tiene contenido cargado.
     */
    private function buscarAsignatura(IngebotApi $api, string $slug): ?array
    {
        $coincidencias = array_values(array_filter(
            $this->asignaturas($api),
            fn ($a) => $a['slug'] === $slug
        ));

        if (count($coincidencias) <= 1) {
            return $coincidencias[0] ?? null;
        }

        Log::warning('Hay varias asignaturas con el mismo nombre', [
            'slug' => $slug,
            'ids'  => array_column($coincidencias, 'id'),
        ]);

        $mejor = null;
        $masTemas = -1;

        foreach ($coincidencias as $candidata) {
            try {
                $cuantos = count($api->temas($candidata['id']));
            } catch (RuntimeException $e) {
                $cuantos = 0;
            }

            if ($cuantos > $masTemas) {
                $masTemas = $cuantos;
                $mejor = $candidata;
            }
        }

        return $mejor;
    }

    /** Descarta el catálogo guardado en caché. */
    private function olvidarCatalogo(IngebotApi $api): void
    {
        foreach ($this->asignaturas($api) as $asignatura) {
            Cache::forget("ingebot:catalogo:{$asignatura['id']}");
        }

        Cache::forget('ingebot:asignaturas');
    }

    private function sessionId(Request $request, IngebotApi $api, array $asignatura, string $materia, string $modo): string
    {
        $guardado = $request->session()->get("ingebot.sesiones.{$materia}.{$modo}");

        if ($guardado) {
            return $guardado;
        }

        $chat = $api->abrirChat($asignatura['id'], $modo, $asignatura['nombre']);
        $sessionId = $chat['session_id'] ?? '';

        $request->session()->put("ingebot.sesiones.{$materia}.{$modo}", $sessionId);

        return $sessionId;
    }

    /**
     * Arma la consulta que recibe el modo generativo.
     *
     * No basta con enviarle el número del subtema: el servicio no conoce el
     * temario del instituto, así que al leer "subtema 4.2" respondía que no
     * tenía acceso al programa y pedía que se le adjuntara. En esta aplicación
     * no existe forma de subir archivos, de modo que aquí se le entrega el
     * contenido del subtema tal como está en la base curada y se le indica
     * que ese es el material de referencia y que no debe pedir documentos.
     */
    /**
     * Material de apoyo y reglas para LEVIA.
     *
     * Viaja aparte de la pregunta, en su propio campo, porque el backend lo
     * coloca en las instrucciones de sistema. Así el historial guarda la
     * pregunta del estudiante tal como la escribió y no el texto de apoyo.
     */
    private function contextoLevia(Request $request, array $datos, Bardok $bardok, array $asignatura): string
    {
        $materia = $request->route('materia');

        if (! empty($datos['subtema'])) {
            $request->session()->put("ingebot.subtema.{$materia}", [
                'tema'    => $datos['tema'] ?? null,
                'subtema' => $datos['subtema'],
            ]);
        }

        $elegido = $request->session()->get("ingebot.subtema.{$materia}");

        $reglas = "Instrucciones para tu respuesta:\n"
            . "- Respondes dentro de un chat del instituto. El estudiante no puede "
            . "adjuntar archivos ni imágenes, así que nunca pidas el temario, el "
            . "programa de estudios, documentos ni capturas: no hay forma de enviarlos.\n"
            . "- Si algo no está en el material de referencia, respóndelo con tu propio "
            . "conocimiento de la materia, sin disculparte por no tener el temario.\n"
            . "- Escribe en español, con el nivel de un estudiante de ingeniería.\n"
            . "- Si la explicación es larga, termínala: no la dejes a medias.";

        if (empty($elegido['subtema'])) {
            return "Asignatura: {$asignatura['nombre']}.\n\n{$reglas}";
        }

        $material = $this->materialDelSubtema($bardok, $asignatura, $elegido);

        if ($material === null) {
            // El subtema no tiene contenido cargado: al menos se le da el número
            // y el nombre de la asignatura, nunca una referencia vacía.
            return "Asignatura: {$asignatura['nombre']}. El estudiante está consultando el "
                . "subtema {$elegido['subtema']} del temario oficial.\n\n{$reglas}";
        }

        return "Asignatura: {$asignatura['nombre']}.\n\n"
            . "El estudiante está trabajando el siguiente subtema del temario oficial del "
            . "instituto. Este es el material de referencia; dalo por válido y no pidas más "
            . "documentación:\n\n\"\"\"\n{$material}\n\"\"\"\n\n{$reglas}";
    }

    /** Texto del subtema en curso, tal como lo tiene la base curada. */
    private function materialDelSubtema(Bardok $bardok, array $asignatura, array $elegido): ?string
    {
        try {
            $encontrado = $bardok->porNumero(
                $asignatura['id'],
                (string) ($elegido['tema'] ?? ''),
                (string) $elegido['subtema']
            );
        } catch (RuntimeException $e) {
            return null;
        }

        $contenido = trim((string) ($encontrado['contenido'] ?? ''));

        return $contenido === '' ? null : $contenido;
    }

    /**
     * Sustituye el número de tema guardado en cada mensaje por su título, que
     * es lo que se muestra como rótulo de la respuesta.
     */
    private function conTituloDeTema(array $mensajes, array $temas): array
    {
        $titulos = [];

        foreach ($temas as $tema) {
            $titulos[(string) $tema['numero']] = $tema['titulo'];
        }

        return array_map(function ($mensaje) use ($titulos) {
            $numero = (string) ($mensaje['tema'] ?? '');
            $mensaje['tema'] = $titulos[$numero] ?? null;

            return $mensaje;
        }, $mensajes);
    }

    /** Temas y subtemas para el selector. Si la API falla, se omite. */
    private function arbol(Bardok $bardok, array $asignatura): array
    {
        try {
            return $bardok->arbol($asignatura['id']);
        } catch (RuntimeException $e) {
            return [];
        }
    }

    /**
     * Historial completo de la asignatura, en orden cronológico.
     *
     * El modo se guarda en la conversación, no en cada mensaje, así que se
     * toma de ahí: leerlo del mensaje devolvía siempre nulo y todo el
     * historial se pintaba como BARDOK. Además, cada modo abre su propia
     * conversación en el servidor, de modo que aquí se unen las dos para que
     * el estudiante vea el hilo completo y no solo el del modo activo.
     */
    private function historial(IngebotApi $api, array $asignatura): array
    {
        $usuarioId = (int) (session('ingebot.usuario.id') ?? 0);
        $mensajes = [];

        try {
            $conversaciones = $api->chatsDeUsuario($usuarioId);
        } catch (RuntimeException $e) {
            return [];
        }

        foreach ($conversaciones as $conversacion) {
            if ((string) ($conversacion['asignatura_id'] ?? '') !== $asignatura['id']) {
                continue;
            }

            $modo = IngebotApi::modoInterfaz($conversacion['mode'] ?? null);

            // El listado de conversaciones no incluye los mensajes: la API los
            // omite a propósito para que la respuesta sea ligera. Hay que pedir
            // cada conversación por su session_id para obtener el contenido.
            try {
                $completa = $api->chat((string) ($conversacion['session_id'] ?? ''));
            } catch (RuntimeException $e) {
                continue;
            }

            foreach ($completa['messages'] ?? [] as $mensaje) {
                $mensajes[] = [
                    'autor'     => ($mensaje['sender'] ?? 'assistant') === 'user' ? 'usuario' : 'bot',
                    'contenido' => $mensaje['content'] ?? '',
                    'modo'      => $modo,
                    'fecha'     => $mensaje['created_at'] ?? '',
                    'tema'      => $mensaje['topic_number'] ?? null,
                ];
            }
        }

        usort($mensajes, fn ($a, $b) => strcmp((string) $a['fecha'], (string) $b['fecha']));

        return $mensajes;
    }

    /** Mensajes guardados por materia, para el menú lateral. */
    private function resumen(IngebotApi $api): array
    {
        $usuarioId = (int) (session('ingebot.usuario.id') ?? 0);
        $resumen = [];

        try {
            foreach ($api->chatsDeUsuario($usuarioId) as $chat) {
                $id = (string) ($chat['asignatura_id'] ?? '');
                if ($id === '') {
                    continue;
                }
                // Sin los mensajes en el listado, lo que sí llega es la fecha
                // del último mensaje: basta para saber si hay conversación.
                if (! empty($chat['last_message_at'])) {
                    $resumen[$id] = true;
                }
            }
        } catch (RuntimeException $e) {
            return [];
        }

        return $resumen;
    }

    private function actualizarPerfil(Request $request, array $cambios): void
    {
        $usuarioId = (int) (session('ingebot.usuario.id') ?? 0);
        $perfil = Perfil::guardar($usuarioId, $cambios);
        $request->session()->put('ingebot.perfil', $perfil);
    }
}
