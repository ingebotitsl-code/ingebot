@extends('layouts.app')

@section('titulo', 'Cuenta')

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
            <h1 class="cabecera__titulo">CUENTA</h1>
        </header>

        <main class="hoja">
            <div class="hoja__interior">

                @if (session('estado'))
                    <div class="aviso" style="background: linear-gradient(180deg, rgba(150,225,95,.85), rgba(85,170,45,.8));" role="status">
                        {{ session('estado') }}
                    </div>
                @endif

                <h2 class="hoja__titulo">Tu perfil</h2>
                <p class="hoja__entrada">Así te ve INGEBOT durante las conversaciones.</p>

                <form class="tarjeta" method="POST" action="{{ route('cuenta.guardar') }}" enctype="multipart/form-data">
                    @csrf
                    @method('PATCH')

                    <p class="tarjeta__titulo">Foto y nombre</p>

                    <div class="retrato">
                        <img src="{{ $perfil['avatar'] }}" alt="Tu foto de perfil" data-retrato>
                        <div>
                            <label class="boton boton--auto boton--fantasma" for="foto" style="display:inline-flex;">
                                Cambiar foto
                            </label>
                            <input class="solo-lectores" id="foto" name="foto" type="file"
                                   accept="image/png,image/jpeg,image/webp" data-foto>
                            <p class="fila__texto">PNG, JPG o WEBP, hasta 2 MB.</p>
                        </div>
                    </div>

                    <div class="campo">
                        <label class="campo__etiqueta" for="nombre_chat">Nombre para el chatbot</label>
                        <input class="campo__control" id="nombre_chat" name="nombre_chat" type="text"
                               maxlength="30" value="{{ old('nombre_chat', $perfil['nombre']) }}"
                               placeholder="Cómo quieres que te llame">
                        @error('nombre_chat') <span class="campo__error" style="color: var(--bardok);">{{ $message }}</span> @enderror
                    </div>

                    <button class="boton boton--principal" type="submit">Guardar cambios</button>
                </form>

                <div class="tarjeta">
                    <p class="tarjeta__titulo">Acceso</p>

                    <div class="fila">
                        <div>
                            <strong>Correo institucional</strong>
                            <p class="fila__texto">{{ $perfil['email'] }}</p>
                        </div>
                    </div>

                    <div class="fila">
                        <div>
                            <strong>Cerrar sesión</strong>
                            <p class="fila__texto">Tus conversaciones quedan guardadas.</p>
                        </div>
                        <form method="POST" action="{{ route('logout') }}">
                            @csrf
                            <button class="boton boton--peligro boton--auto" type="submit">Salir</button>
                        </form>
                    </div>
                </div>

            </div>
        </main>
    </div>
</div>
@endsection
