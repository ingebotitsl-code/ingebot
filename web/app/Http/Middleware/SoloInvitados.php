<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Impide que un usuario con sesión abierta regrese a la pantalla de login.
 * Redirige a la selección de materias, no a "/", para no crear un bucle.
 */
class SoloInvitados
{
    public function handle(Request $request, Closure $next): Response
    {
        if (session()->has('ingebot.token')) {
            return redirect()->route('bienvenida');
        }

        return $next($request);
    }
}
