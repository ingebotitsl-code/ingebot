<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * La sesión de IngeBot no vive en una tabla local: se sostiene con el token
 * JWT que devuelve la API. Este middleware sustituye al guard "auth" de
 * Laravel y protege las rutas de la aplicación.
 */
class SesionApi
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! session()->has('ingebot.token')) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Tu sesión expiró. Vuelve a iniciar sesión.',
                ], 401);
            }

            return redirect()->route('login');
        }

        return $next($request);
    }
}
