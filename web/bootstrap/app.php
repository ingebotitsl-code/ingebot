<?php

use App\Http\Middleware\LimpiarRecordatorioInvalido;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Railway recibe las visitas por https y se las pasa a Laravel.
        // Con esto Laravel genera las ligas de estilos con https.
        $middleware->trustProxies(at: '*');

        $middleware->web(append: [
            LimpiarRecordatorioInvalido::class,
        ]);

        // Con sesión abierta, "/" (el login) manda a la pantalla de materias.
        // Sin esto Laravel redirige a "/" y se crea un bucle infinito.
        $middleware->redirectUsersTo('/materias');

        // Sin sesión, cualquier ruta protegida manda al login.
        $middleware->redirectGuestsTo('/');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
