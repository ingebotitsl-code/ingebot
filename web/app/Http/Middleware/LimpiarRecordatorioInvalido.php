<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Auth\SessionGuard;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;
use Symfony\Component\HttpFoundation\Response;
use TypeError;

/**
 * El navegador puede conservar la cookie de "recordarme" de una cuenta que ya
 * no existe (por ejemplo después de un `migrate:fresh`). En ese caso Laravel
 * llama hash_equals() con null y revienta con un error 500 antes de llegar a
 * la aplicación. Aquí se detecta esa cookie huérfana, se borra y se recarga la
 * página, en lugar de tumbar el sitio.
 */
class LimpiarRecordatorioInvalido
{
    public function handle(Request $request, Closure $next): Response
    {
        $cookie = 'remember_web_' . sha1(SessionGuard::class);

        if (! $request->cookies->has($cookie)) {
            return $next($request);
        }

        try {
            Auth::guard('web')->user();
        } catch (TypeError $e) {
            $request->cookies->remove($cookie);
            $request->session()->flush();
            $request->session()->regenerate();

            Cookie::queue(Cookie::forget($cookie));

            return redirect()->to($request->getRequestUri());
        }

        return $next($request);
    }
}
