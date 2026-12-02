<?php

namespace App\Providers;

use App\Services\IngebotApi;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Cualquier servicio que reciba IngebotApi por inyección obtiene el
        // cliente con el token de la sesión activa. Sin esta línea, el
        // contenedor construiría un cliente sin autenticar y la API
        // respondería 401.
        $this->app->bind(IngebotApi::class, fn () => IngebotApi::conSesion());
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
