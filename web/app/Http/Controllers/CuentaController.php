<?php

namespace App\Http\Controllers;

use App\Services\IngebotApi;
use App\Services\Perfil;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class CuentaController extends Controller
{
    public function mostrar()
    {
        return view('account.cuenta', $this->contextoComun());
    }

    public function guardar(Request $request)
    {
        $datos = $request->validate([
            'nombre_chat' => ['nullable', 'string', 'max:30'],
            'foto'        => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'foto.max'   => 'La imagen no debe pasar de 2 MB.',
            'foto.image' => 'El archivo debe ser una imagen.',
        ]);

        $usuarioId = (int) (session('ingebot.usuario.id') ?? 0);
        $perfilActual = Perfil::leer($usuarioId);
        $cambios = [];

        if ($request->hasFile('foto')) {
            if ($perfilActual['foto']) {
                Storage::disk('public')->delete($perfilActual['foto']);
            }
            $cambios['foto'] = $request->file('foto')->store('avatares', 'public');
        }

        if (! empty($datos['nombre_chat'])) {
            $cambios['nombre_chat'] = $datos['nombre_chat'];
        }

        if ($cambios) {
            $request->session()->put('ingebot.perfil', Perfil::guardar($usuarioId, $cambios));
        }

        return back()->with('estado', 'Guardamos tus cambios.');
    }

    public function opciones()
    {
        return view('account.opciones', $this->contextoComun());
    }

    public function acerca()
    {
        return view('account.acerca', $this->contextoComun());
    }

    /** Datos que necesitan el menú lateral y el layout en todas estas vistas. */
    private function contextoComun(): array
    {
        $perfil = Perfil::paraVista();
        $asignaturas = [];

        try {
            $api = IngebotApi::conSesion();
            $asignaturas = collect($api->asignaturas())
                ->map(fn ($a) => [
                    'id'     => (string) ($a['_id'] ?? ''),
                    'nombre' => $a['nombre'] ?? 'Sin nombre',
                    'slug'   => IngebotApi::slug($a['nombre'] ?? ''),
                ])
                ->values()
                ->all();
        } catch (RuntimeException $e) {
            $asignaturas = [];
        }

        return [
            'perfil'        => $perfil,
            'tema'          => $perfil['tema'],
            'asignaturas'   => $asignaturas,
            'resumen'       => $this->resumen(),
            'materiaActual' => null,
        ];
    }

    /**
     * Qué asignaturas tienen conversación guardada. Sin esto, el menú lateral
     * de estas pantallas mostraba "Sin conversación aún" aunque el estudiante
     * ya hubiera conversado.
     */
    private function resumen(): array
    {
        $resumen = [];

        try {
            $api = IngebotApi::conSesion();
            $usuarioId = (int) (session('ingebot.usuario.id') ?? 0);

            foreach ($api->chatsDeUsuario($usuarioId) as $chat) {
                $id = (string) ($chat['asignatura_id'] ?? '');

                if ($id !== '' && ! empty($chat['last_message_at'])) {
                    $resumen[$id] = true;
                }
            }
        } catch (RuntimeException $e) {
            return [];
        }

        return $resumen;
    }
}
