<?php

namespace App\Http\Controllers;

use App\Services\IngebotApi;
use App\Services\Perfil;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class AccesoController extends Controller
{
    public function formulario()
    {
        return view('auth.login', ['tema' => 'light']);
    }

    /**
     * El backend valida que el correo institucional corresponda al número de
     * control y que el alumno siga vigente ante la API del instituto. Aquí solo
     * se traduce su respuesta a la sesión de la interfaz.
     */
    public function entrar(Request $request)
    {
        $dominio = config('ingebot.dominio');

        $datos = $request->validate([
            'email'      => ['required', 'email', 'ends_with:@' . $dominio],
            'password'   => ['required', 'string'],
            'recordarme' => ['nullable', 'boolean'],
        ], [
            'email.ends_with'   => "Usa tu correo institucional terminado en @{$dominio}.",
            'email.required'    => 'Escribe tu correo institucional.',
            'email.email'       => 'Ese correo no tiene un formato válido.',
            'password.required' => 'Escribe tu número de control.',
        ]);

        try {
            $sesion = (new IngebotApi())->login(strtolower(trim($datos['email'])), $datos['password']);
        } catch (RuntimeException $e) {
            throw ValidationException::withMessages(['email' => $e->getMessage()]);
        }

        $usuario = $sesion['usuario'] ?? [];

        $request->session()->regenerate();
        $request->session()->put('ingebot.token', $sesion['token'] ?? null);
        $request->session()->put('ingebot.usuario', $usuario);
        $request->session()->put('ingebot.alumno', $sesion['alumno'] ?? []);
        $request->session()->put('ingebot.perfil', Perfil::leer((int) ($usuario['id'] ?? 0)));

        return redirect()->intended(route('bienvenida'));
    }

    public function salir(Request $request)
    {
        $request->session()->flush();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('estado', 'Cerraste sesión.');
    }
}
