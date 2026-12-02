<?php

use App\Http\Controllers\AccesoController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\CuentaController;
use App\Http\Middleware\SesionApi;
use App\Http\Middleware\SoloInvitados;
use Illuminate\Support\Facades\Route;

/* ---------- Acceso ---------- */
Route::middleware(SoloInvitados::class)->group(function () {
    Route::get('/', [AccesoController::class, 'formulario'])->name('login');
    Route::post('/entrar', [AccesoController::class, 'entrar'])->name('login.enviar');
});

Route::post('/salir', [AccesoController::class, 'salir'])->name('logout');

/* ---------- Aplicación ---------- */
Route::middleware(SesionApi::class)->group(function () {

    Route::get('/materias', [ChatController::class, 'bienvenida'])->name('bienvenida');

    // El slug se resuelve contra el catálogo que devuelve la API, así que no
    // se restringe con una lista fija de materias.
    Route::get('/chat/{materia}', [ChatController::class, 'mostrar'])
        ->where('materia', '[a-z0-9\-]+')
        ->name('chat.mostrar');

    Route::post('/chat/{materia}/mensaje', [ChatController::class, 'enviar'])
        ->where('materia', '[a-z0-9\-]+')
        ->name('chat.enviar');

    Route::post('/chat/modo', [ChatController::class, 'cambiarModo'])->name('chat.modo');
    Route::post('/chat/tema', [ChatController::class, 'cambiarTema'])->name('chat.tema');
    Route::delete('/chat', [ChatController::class, 'vaciar'])->name('chat.vaciar');

    Route::get('/cuenta', [CuentaController::class, 'mostrar'])->name('cuenta');
    Route::patch('/cuenta', [CuentaController::class, 'guardar'])->name('cuenta.guardar');
    Route::get('/opciones', [CuentaController::class, 'opciones'])->name('opciones');
    Route::get('/acerca-de', [CuentaController::class, 'acerca'])->name('acerca');
});
