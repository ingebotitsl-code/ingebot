@extends('layouts.app')

@section('titulo', 'Entrar')

@section('cuerpo')
<main class="escena">
    <div class="escena__panel">

        <div class="marca marca--personaje">
            @include('partials.personaje', ['alto' => 150])
        </div>

        <h1 class="marca-nombre">INGEBOT</h1>
        <p class="marca-lema">Tutor de cálculo y programación para estudiantes del ITS Lerdo.</p>

        @if ($errors->any())
            <div class="aviso" role="alert">{{ $errors->first() }}</div>
        @endif

        @if (session('estado'))
            <div class="aviso" style="background: linear-gradient(180deg, rgba(150,225,95,.85), rgba(85,170,45,.8));" role="status">
                {{ session('estado') }}
            </div>
        @endif

        <form method="POST" action="{{ route('login.enviar') }}" novalidate>
            @csrf

            <div class="campo">
                <label class="campo__etiqueta" for="email">Correo institucional</label>
                <input class="campo__control" id="email" name="email" type="email"
                       inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false"
                       placeholder="matricula{{ '@' }}{{ config('ingebot.dominio') }}"
                       value="{{ old('email') }}" required autofocus>
                <span class="campo__ayuda">Solo se aceptan cuentas terminadas en {{ '@' }}{{ config('ingebot.dominio') }}.</span>
            </div>

            <div class="campo">
                <label class="campo__etiqueta" for="password">Número de control</label>
                <input class="campo__control" id="password" name="password" type="password"
                       autocomplete="current-password" placeholder="Tu número de control" required>
                <span class="campo__ayuda">Tu número de control es tu contraseña de acceso.</span>
            </div>

            <label class="recordarme">
                <input type="checkbox" name="recordarme" value="1" @checked(old('recordarme'))>
                Mantener mi sesión abierta en este dispositivo
            </label>

            <button class="boton" type="submit">
                Entrar
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6"/>
                </svg>
            </button>
        </form>

        <p class="campo__ayuda" style="text-align:center; margin-top:22px;">
            ¿Problemas para entrar? Acude al Departamento de Sistemas y Computación.
        </p>
    </div>
</main>
@endsection
