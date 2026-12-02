@extends('layouts.app')

@section('titulo', 'Acerca de')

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
            <h1 class="cabecera__titulo">Acerca de</h1>
        </header>

        <main class="hoja">
            <div class="hoja__interior">

                <div style="text-align:center; margin-bottom:26px;">
                    <div class="marca marca--personaje" style="box-shadow:none; margin-bottom:18px;">
                        @include('partials.animacion', ['nombre' => 'ingebot-creditos', 'alto' => 150])
                    </div>
                    <h2 class="hoja__titulo">INGEBOT</h2>
                    <p class="hoja__entrada">Versión {{ config('ingebot.version') }}</p>
                </div>

                <div class="tarjeta">
                    <p class="tarjeta__titulo">Qué es</p>
                    <p style="margin:0;">
                        Asistente de consulta académica para estudiantes del Instituto Tecnológico Superior de Lerdo.
                        Resuelve dudas de Cálculo Diferencial, Cálculo Integral, Cálculo Vectorial y
                        Programación Orientada a Objetos.
                    </p>
                </div>

                <div class="tarjeta">
                    <p class="tarjeta__titulo">Los dos modos</p>
                    <p style="margin:0 0 10px;"><strong style="color: #ffb3af;">BARDOK</strong> — responde con el material registrado en la base de datos del proyecto.</p>
                    <p style="margin:0;"><strong style="color: #b9c4ff;">LEVIA</strong> — cuando la base de datos no cubre el tema, amplía la respuesta con inteligencia artificial.</p>
                </div>

                <div class="tarjeta">
                    <p class="tarjeta__titulo">Créditos</p>
                    <ul class="creditos">
                        @foreach (config('ingebot.creditos') as $persona)
                            <li>
                                <b>{{ $persona['nombre'] }}</b>
                                <span>{{ $persona['rol'] }}</span>
                            </li>
                        @endforeach
                    </ul>
                </div>

                <div class="tarjeta">
                    <p class="tarjeta__titulo">Institución</p>
                    <p style="margin:0;">
                        Instituto Tecnológico Superior de Lerdo<br>
                        Ingeniería en Sistemas Computacionales<br>
                        Lerdo, Durango · {{ date('Y') }}
                    </p>
                </div>

            </div>
        </main>
    </div>
</div>
@endsection
