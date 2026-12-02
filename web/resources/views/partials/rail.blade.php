{{-- Menú lateral. Cajón sobre móvil, columna fija en escritorio. --}}
<div class="velo" data-velo></div>

<aside class="rail" id="menu" data-rail aria-label="Menú principal">

    <div class="rail__marca">
        @include('partials.cara', ['modo' => 'neutra', 'clase' => 'cara--marca'])
        INGEBOT
    </div>

    <form method="POST" action="{{ route('logout') }}">
        @csrf
        <button class="rail__enlace" type="submit">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M15 17l5-5-5-5M20 12H9M12 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"/>
            </svg>
            Cerrar sesión
        </button>
    </form>

    <button class="rail__enlace" type="button" data-desplegar="cajon-chats"
            aria-expanded="{{ request()->routeIs('chat.*') ? 'true' : 'false' }}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/>
        </svg>
        Mis chats
        <svg class="rail__flecha" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <path d="M9 6l6 6-6 6"/>
        </svg>
    </button>

    <div class="rail__cajon {{ request()->routeIs('chat.*') ? '' : 'oculto' }}" id="cajon-chats">
        @forelse (($asignaturas ?? []) as $asignatura)
            <a class="rail__materia {{ ($materiaActual ?? null) === $asignatura['slug'] ? 'esta-activa' : '' }}"
               href="{{ route('chat.mostrar', $asignatura['slug']) }}">
                {{ $asignatura['nombre'] }}
                <span class="rail__meta">
                    {{ ! empty($resumen[$asignatura['id']]) ? 'Conversación guardada' : 'Sin conversación aún' }}
                </span>
            </a>
        @empty
            <span class="rail__meta" style="padding:8px 11px;">Catálogo no disponible</span>
        @endforelse
    </div>

    {{-- Opciones se despliega en el propio menú, como Mis chats: así el
         estudiante no pierde la conversación que tiene abierta. --}}
    <button class="rail__enlace" type="button" data-desplegar="cajon-opciones" aria-expanded="false">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10 2.1 2.1m0-14.2-2.1 2.1m-10 10-2.1 2.1"/>
        </svg>
        Opciones
        <svg class="rail__flecha" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <path d="M9 6l6 6-6 6"/>
        </svg>
    </button>

    <div class="rail__cajon oculto" id="cajon-opciones">
        <div class="rail__ajuste">
            <span>
                Modo oscuro
                <span class="rail__meta">Se recuerda en este dispositivo</span>
            </span>
            <button class="palanca" type="button" data-palanca-tema aria-pressed="false">
                <span class="solo-lectores">Cambiar entre tema claro y oscuro</span>
            </button>
        </div>
    </div>

    <a class="rail__enlace" href="{{ route('acerca') }}" @if(request()->routeIs('acerca')) aria-current="page" @endif>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8.5v.5"/>
        </svg>
        Acerca de
    </a>

    <div class="rail__pie">
        {{ $perfil['email'] ?? '' }}<br>
        Instituto Tecnológico Superior de Lerdo
    </div>
</aside>
