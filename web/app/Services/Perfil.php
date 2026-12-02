<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

/**
 * Preferencias locales del estudiante: foto, nombre para el chatbot, tema y
 * modo preferido.
 *
 * La API todavía no expone estos campos, así que se guardan del lado de la
 * interfaz, en un archivo JSON por usuario (storage/app/private/perfiles). Cuando el backend los incorpore,
 * solo hay que cambiar leer() y guardar() por llamadas a la API.
 */
class Perfil
{
    private const CARPETA = 'perfiles';

    public static function leer(int $usuarioId): array
    {
        $ruta = self::ruta($usuarioId);

        if (! Storage::disk('local')->exists($ruta)) {
            return self::porDefecto();
        }

        $datos = json_decode(Storage::disk('local')->get($ruta), true);

        return is_array($datos)
            ? array_merge(self::porDefecto(), $datos)
            : self::porDefecto();
    }

    public static function guardar(int $usuarioId, array $cambios): array
    {
        $perfil = array_merge(self::leer($usuarioId), $cambios);

        Storage::disk('local')->put(
            self::ruta($usuarioId),
            json_encode($perfil, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)
        );

        return $perfil;
    }

    /** Datos que la vista necesita, ya resueltos. */
    public static function paraVista(): array
    {
        $usuario = session('ingebot.usuario', []);
        $perfil  = session('ingebot.perfil', self::porDefecto());

        $nombre = $perfil['nombre_chat']
            ?: strtok((string) ($usuario['username'] ?? 'Estudiante'), ' ');

        return [
            'id'             => $usuario['id'] ?? null,
            'nombre'         => $nombre,
            'username'       => $usuario['username'] ?? '',
            'email'          => $usuario['email'] ?? '',
            'numero_control' => $usuario['numero_control'] ?? '',
            'avatar'         => $perfil['foto']
                ? Storage::disk('public')->url($perfil['foto'])
                : asset('img/avatar-por-defecto.svg'),
            'tema'           => $perfil['tema'],
            'modo'           => $perfil['modo_preferido'],
        ];
    }

    private static function porDefecto(): array
    {
        return [
            'nombre_chat'    => null,
            'foto'           => null,
            'tema'           => 'light',
            'modo_preferido' => 'bardok',
        ];
    }

    private static function ruta(int $usuarioId): string
    {
        return self::CARPETA . "/{$usuarioId}.json";
    }
}
