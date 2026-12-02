@extends('layouts.app')

@section('titulo', $asignatura['nombre'])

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

            <h1 class="cabecera__titulo">{{ $asignatura['nombre'] }}</h1>

            <div class="radio-input" role="radiogroup" aria-label="Modo de respuesta"
                 data-modo-selector data-modo="{{ $modo }}">
                <div class="glass" aria-hidden="true"><div class="glass-inner"></div></div>

                <div class="selector">
                    <label class="choice choice--bardok {{ $modo === 'bardok' ? 'esta-elegida' : '' }}">
                        <div>
                            <input class="choice-circle" type="radio" name="modo" value="bardok"
                                   aria-label="BARDOK, responde solo con la base de datos"
                                   @checked($modo === 'bardok')>
                            <span class="ball"></span>
                        </div>
                        <span class="choice-name">BARDOK</span>
                    </label>

                    <label class="choice choice--levia {{ $modo === 'levia' ? 'esta-elegida' : '' }}">
                        <div>
                            <input class="choice-circle" type="radio" name="modo" value="levia"
                                   aria-label="LEVIA, complementa con inteligencia artificial"
                                   @checked($modo === 'levia')>
                            <span class="ball"></span>
                        </div>
                        <span class="choice-name">LEVIA</span>
                    </label>
                </div>
            </div>
        </header>

        <div class="hilo" data-hilo role="log" aria-live="polite" aria-label="Conversación">
            <p class="tema-actual">{{ $asignatura['nombre'] }}</p>

            @forelse ($mensajes as $mensaje)
                @if ($mensaje['autor'] === 'usuario')
                    <div class="mensaje mensaje--yo">
                        <img class="avatar-usuario" src="{{ $perfil['avatar'] }}" alt="">
                        <div class="burbuja burbuja--yo"><span class="burbuja__texto">{{ $mensaje['contenido'] }}</span></div>
                    </div>
                @else
                    <div class="mensaje">
                        <div class="sello">@include('partials.cara', ['modo' => $mensaje['modo']])</div>
                        <div class="burbuja burbuja--{{ $mensaje['modo'] }}"><span class="burbuja__firma">{{ strtoupper($mensaje['modo']) }}@if(! empty($mensaje['tema']))<span class="burbuja__tema"> — {{ strtoupper($mensaje['tema']) }}</span>@endif</span><span class="burbuja__texto">{!! App\Services\Formato::enriquecer($mensaje['contenido']) !!}</span></div>
                    </div>
                @endif
            @empty
                <div class="mensaje">
                    <div class="sello">@include('partials.cara', ['modo' => $modo])</div>
                    <div class="burbuja burbuja--{{ $modo }}"><span class="burbuja__firma">{{ strtoupper($modo) }}</span><span class="burbuja__texto">¿En qué te puedo orientar de {{ $asignatura['nombre'] }}?</span></div>
                </div>
            @endforelse
        </div>

        {{-- Selector de temas y subtemas. Aparece al abrir la materia y se
             retira en cuanto el estudiante elige un subtema. --}}
        @if ($temas)
        <div class="selector-temas" data-selector @if($mensajes) hidden @endif>

            <div class="selector__paso" data-paso="temas">
                <p class="selector__titulo">Elige un tema para conversar</p>
                <div class="carrusel">
                    <button class="carrusel__flecha carrusel__flecha--izq" type="button"
                            data-girar="-1" aria-label="Tema anterior">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                            <path d="M15 6l-6 6 6 6"/>
                        </svg>
                    </button>

                    <div class="carrusel__ventana">
                    <div class="carrusel__pista" data-carrusel>
                        @foreach ($temas as $i => $unidad)
                            <button class="globo" type="button"
                                    style="--retardo: {{ $i * 0.45 }}s"
                                    data-tema="{{ $unidad['numero'] }}"
                                    data-titulo="{{ $unidad['titulo'] }}">
                                <span class="globo__numero">{{ $unidad['numero'] }}</span>
                                {{ $unidad['titulo'] }}
                            </button>
                        @endforeach
                    </div>
                    </div>

                    <button class="carrusel__flecha carrusel__flecha--der" type="button"
                            data-girar="1" aria-label="Tema siguiente">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                            <path d="M9 6l6 6-6 6"/>
                        </svg>
                    </button>
                </div>
            </div>

            <div class="selector__paso" data-paso="subtemas" hidden>
                <p class="selector__encabezado">
                    Hoy hablaremos de:
                    <span class="selector__tema" data-tema-elegido></span>
                    <button class="selector__volver" type="button" data-volver title="Cambiar de tema">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                            <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/>
                            <path d="M21 3v5h-5"/>
                            <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/>
                            <path d="M3 21v-5h5"/>
                        </svg>
                        <span>Cambiar de tema</span>
                    </button>
                </p>
                <p class="selector__titulo">¿De qué te gustaría resolver dudas?</p>
                <div class="baraja" data-baraja></div>
            </div>
        </div>
        @endif

        <form class="redactor" data-redactor autocomplete="off">
            @if ($temas)
                {{-- Reabre el selector sin perder la conversación en curso --}}
                <button class="redactor__temas" type="button" data-abrir-selector
                        title="Elegir otro tema o subtema">
                    <span class="solo-lectores">Elegir otro tema o subtema</span>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                        <path d="M4 7h10M4 12h7M4 17h10"/>
                        <path d="M17 15l3 3 3-3M20 18V9"/>
                    </svg>
                </button>
            @endif
            <label class="solo-lectores" for="texto">Escribe tu pregunta</label>
            <textarea class="redactor__texto" id="texto" name="contenido" rows="1"
                      placeholder="Escribe tu pregunta de {{ $asignatura['nombre'] }}…" data-texto></textarea>
            <button class="redactor__enviar" type="submit" data-enviar disabled>
                <span class="solo-lectores">Enviar</span>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                    <path d="M5 12h13M12 5l7 7-7 7"/>
                </svg>
            </button>
        </form>
    </div>
</div>

@push('scripts')
<script>
    window.INGEBOT_TEMAS = @json($temas ?? []);
</script>
@endpush
@endsection
