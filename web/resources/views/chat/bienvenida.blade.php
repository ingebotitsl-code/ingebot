@extends('layouts.app')

@section('titulo', 'Elige una materia')

@section('cuerpo')
<main class="escena">
    <div class="bienvenida" style="width:100%; max-width:820px;">

        <p class="bienvenida__saludo">Hola, {{ $perfil['nombre'] }}</p>

        @if ($aviso)
            <div class="aviso" role="alert" style="max-width:520px;margin:0 auto;">
                {{ $aviso }}
            </div>
        @endif

        <div class="sistema-solar">
            <div class="sistema-solar__nucleo" data-nucleo>
                @include('partials.animacion', ['nombre' => 'ingebot-personaje', 'quieto' => 'ingebot-personaje-quieto', 'alto' => 155, 'clase' => 'personaje--nucleo'])
                {{-- La imagen del salto no va aquí: se crea al elegir materia,
                     para que el GIF empiece por su primer cuadro y el golpe
                     caiga a tiempo. --}}
            </div>

            <div class="orbita" data-orbita>
                @foreach ($asignaturas as $indice => $asignatura)
                    <div class="orbita__ranura">
                        <a class="nube" href="{{ route('chat.mostrar', $asignatura['slug']) }}">
                            @include('partials.nube', ['n' => $indice])
                            <span class="nube__texto {{ mb_strlen($asignatura['nombre']) > 22 ? 'nube__texto--largo' : '' }}">{{ $asignatura['nombre'] }}</span>
                        </a>
                    </div>
                @endforeach
            </div>
        </div>

        <p class="globo-dialogo">
            {{ $asignaturas ? 'Elige una materia para comenzar.' : 'No hay materias disponibles en este momento.' }}
        </p>
    </div>
</main>
@endsection
