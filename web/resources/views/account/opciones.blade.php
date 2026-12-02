@extends('layouts.app')

@section('titulo', 'Opciones')

@section('cuerpo')
<div class="app">
    @include('partials.rail')

    <div class="tablero">
        <header class="cabecera">
            <button class="icono-boton abrir-rail" type="button" data-abrir-rail aria-expanded="false" aria-controls="menu">
                <span class="solo-lectores">Abrir menú</span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                    <path d="M4 7h16M4 12h16M4 17h16"/>
                </svg>
            </button>
            <h1 class="cabecera__titulo">OPCIONES</h1>
        </header>

        <main class="hoja">
            <div class="hoja__interior">

                @if (session('estado'))
                    <div class="aviso" style="background: linear-gradient(180deg, rgba(150,225,95,.85), rgba(85,170,45,.8));" role="status">
                        {{ session('estado') }}
                    </div>
                @endif

                <h2 class="hoja__titulo">Ajustes</h2>
                <p class="hoja__entrada">Controla la apariencia de IngeBot.</p>

                <div class="tarjeta">
                    <p class="tarjeta__titulo">Apariencia</p>
                    <div class="fila">
                        <div>
                            <strong>Modo oscuro</strong>
                            <p class="fila__texto">Cambia el fondo a tinta oscura. Se recuerda en este dispositivo.</p>
                        </div>
                        <button class="palanca" type="button" data-palanca-tema aria-pressed="false">
                            <span class="solo-lectores">Cambiar entre tema claro y oscuro</span>
                        </button>
                    </div>
                </div>

                {{-- Oculto de forma temporal: el vaciado de conversaciones y el
                     acceso al perfil. Para volver a mostrarlos, recupera los
                     bloques del historial de versiones. --}}

            </div>
        </main>
    </div>
</div>
@endsection
