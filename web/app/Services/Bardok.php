<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * Búsqueda del modo BARDOK sobre el catálogo de temas y subtemas.
 *
 * NOTA DE ARQUITECTURA: la API expone el catálogo (temas y subtemas) pero
 * todavía no ofrece un endpoint que responda una pregunta en lenguaje natural.
 * Mientras ese endpoint no exista, la coincidencia se resuelve aquí, del lado
 * de la interfaz. Cuando el backend incorpore su propio buscador, basta con
 * sustituir el cuerpo de responder() por una llamada a la API: el resto de la
 * aplicación no cambia.
 */
class Bardok
{
    /** Palabras sin valor para la coincidencia. */
    private const VACIAS = [
        'que', 'como', 'para', 'una', 'uno', 'del', 'los', 'las', 'por', 'con',
        'sobre', 'cual', 'cuales', 'donde', 'cuando', 'porque', 'este', 'esta',
        'sus', 'mas', 'menos', 'puedes', 'puede', 'quiero', 'necesito', 'dime',
        'explica', 'explicame', 'ayuda', 'ayudame', 'favor', 'hola',
    ];

    /** Mínimo de coincidencias para aceptar un resultado. */
    private const UMBRAL = 1;

    public function __construct(private IngebotApi $api) {}

    /**
     * Devuelve ['contenido' => string, 'tema' => ?string, 'subtema' => ?string]
     * o null cuando el catálogo no cubre la consulta.
     */
    public function responder(string $asignaturaId, string $pregunta): ?array
    {
        $claves = $this->palabrasClave($pregunta);

        if (empty($claves)) {
            return null;
        }

        $mejor = null;
        $mejorPuntaje = 0;

        foreach ($this->catalogo($asignaturaId) as $entrada) {
            $puntaje = $this->puntuar($claves, $entrada);

            // Ante empate gana el subtema: es la respuesta más específica.
            $esMasEspecifico = $puntaje === $mejorPuntaje
                && $entrada['subtema'] !== null
                && ($mejor['subtema'] ?? null) === null;

            if ($puntaje > $mejorPuntaje || ($esMasEspecifico && $puntaje > 0)) {
                $mejorPuntaje = $puntaje;
                $mejor = $entrada;
            }
        }

        if (! $mejor || $mejorPuntaje < self::UMBRAL) {
            return null;
        }

        $respuesta = $this->conTexto($asignaturaId, $mejor);

        if ($respuesta) {
            $respuesta['tema_titulo'] = $this->tituloDelTema($asignaturaId, (string) $mejor['tema']);
        }

        return $respuesta;
    }

    /**
     * Respuesta exacta de un subtema, cuando el estudiante lo eligió desde el
     * selector en lugar de escribir una pregunta. No hay búsqueda: se sabe
     * cuál es.
     */
    public function porNumero(string $asignaturaId, string $tema, ?string $subtema = null): ?array
    {
        foreach ($this->catalogo($asignaturaId) as $entrada) {
            $coincide = (string) $entrada['tema'] === $tema
                && (string) ($entrada['subtema'] ?? '') === (string) $subtema;

            if ($coincide) {
                $respuesta = $this->conTexto($asignaturaId, $entrada);

                if ($respuesta) {
                    $respuesta['tema_titulo'] = $this->tituloDelTema($asignaturaId, $tema);
                }

                return $respuesta;
            }
        }

        return null;
    }

    /** Título de un tema, para rotular la respuesta en la conversación. */
    public function tituloDelTema(string $asignaturaId, ?string $tema): ?string
    {
        if ($tema === null) {
            return null;
        }

        foreach ($this->catalogo($asignaturaId) as $entrada) {
            if ((string) $entrada['tema'] === $tema && $entrada['subtema'] === null) {
                return $entrada['titulo'];
            }
        }

        return null;
    }

    /** Temas con sus subtemas, para construir el selector de la interfaz. */
    public function arbol(string $asignaturaId): array
    {
        $arbol = [];

        foreach ($this->catalogo($asignaturaId) as $entrada) {
            $numeroTema = (string) $entrada['tema'];

            if (! isset($arbol[$numeroTema])) {
                $arbol[$numeroTema] = ['numero' => $numeroTema, 'titulo' => '', 'subtemas' => []];
            }

            if ($entrada['subtema'] === null) {
                $arbol[$numeroTema]['titulo'] = $entrada['titulo'];
                continue;
            }

            $arbol[$numeroTema]['subtemas'][] = [
                'numero' => (string) $entrada['subtema'],
                'titulo' => $entrada['titulo'],
            ];
        }

        return array_values($arbol);
    }

    /**
     * Catálogo plano de la asignatura: cada tema y cada subtema como una
     * entrada buscable. Se cachea porque el contenido cambia poco y así se
     * evita recorrer la API en cada mensaje.
     */
    private function catalogo(string $asignaturaId): array
    {
        return Cache::remember(
            "ingebot:catalogo:{$asignaturaId}",
            now()->addMinutes((int) config('ingebot.cache_catalogo', 30)),
            function () use ($asignaturaId) {
                $entradas = [];

                foreach ($this->api->temas($asignaturaId) as $tema) {
                    $numeroTema = (string) ($tema['numero'] ?? '');
                    $tituloTema = $tema['titulo'] ?? '';

                    $completo = $this->api->tema($asignaturaId, $numeroTema);

                    $entradas[] = [
                        'tema'    => $numeroTema,
                        'subtema' => null,
                        'titulo'  => $tituloTema,
                        'texto'   => $completo['texto'] ?? '',
                    ];

                    foreach ($this->api->subtemas($asignaturaId, $numeroTema) as $sub) {
                        $entradas[] = [
                            'tema'    => $numeroTema,
                            'subtema' => $sub['numero'] ?? null,
                            'titulo'  => $sub['titulo'] ?? '',
                            'texto'   => $sub['texto'] ?? '',
                        ];
                    }
                }

                return $entradas;
            }
        );
    }

    /**
     * Completa una entrada del catálogo con su contenido.
     *
     * El listado de subtemas de la API solo devuelve número y título, así que
     * el texto se pide con la llamada específica del subtema. Sin esto, BARDOK
     * respondería únicamente con el nombre del subtema.
     */
    private function conTexto(string $asignaturaId, array $entrada): ?array
    {
        $texto = trim((string) ($entrada['texto'] ?? ''));

        if ($texto === '') {
            try {
                $completo = $entrada['subtema'] !== null
                    ? $this->api->subtema($asignaturaId, (string) $entrada['tema'], (string) $entrada['subtema'])
                    : $this->api->tema($asignaturaId, (string) $entrada['tema']);

                $texto = trim((string) ($completo['texto'] ?? ''));
                $ejemplos = $completo['ejemplos'] ?? [];
            } catch (\RuntimeException $e) {
                $ejemplos = [];
            }
        } else {
            $ejemplos = $entrada['ejemplos'] ?? [];
        }

        // Sin contenido cargado en la base, BARDOK no tiene nada que responder:
        // es preferible ceder el turno a LEVIA que devolver solo el título.
        if ($texto === '') {
            return null;
        }

        $numero = $entrada['subtema'] ?? $entrada['tema'];
        $contenido = trim($numero . ' ' . ($entrada['titulo'] ?? '')) . "\n\n" . $texto;

        if (! empty($ejemplos) && is_array($ejemplos)) {
            $contenido .= "\n\nEjemplos:\n" . implode("\n\n", array_map('strval', $ejemplos));
        }

        return [
            'contenido' => $contenido,
            'tema'      => $entrada['tema'],
            'subtema'   => $entrada['subtema'],
        ];
    }

    /** El título pesa el doble que el cuerpo: es la señal más confiable. */
    private function puntuar(array $claves, array $entrada): int
    {
        $titulo = $this->normalizar($entrada['titulo'] ?? '');
        $texto  = $this->normalizar($entrada['texto'] ?? '');
        $puntaje = 0;

        foreach ($claves as $clave) {
            if (str_contains($titulo, $clave)) {
                $puntaje += 2;
            } elseif (str_contains($texto, $clave)) {
                $puntaje += 1;
            }
        }

        return $puntaje;
    }

    private function formatear(array $entrada): string
    {
        $numero = $entrada['subtema'] ?? $entrada['tema'];
        $encabezado = trim($numero . ' ' . ($entrada['titulo'] ?? ''));
        $texto = trim((string) ($entrada['texto'] ?? ''));

        if ($texto === '') {
            return $encabezado;
        }

        return $encabezado . "\n\n" . $texto;
    }

    private function palabrasClave(string $texto): array
    {
        $limpio = $this->normalizar($texto);

        return collect(preg_split('/\W+/u', $limpio, -1, PREG_SPLIT_NO_EMPTY))
            ->filter(fn ($palabra) => mb_strlen($palabra) > 3 && ! in_array($palabra, self::VACIAS, true))
            ->unique()
            ->take(8)
            ->values()
            ->all();
    }

    private function normalizar(string $texto): string
    {
        return Str::lower(Str::ascii($texto));
    }
}
