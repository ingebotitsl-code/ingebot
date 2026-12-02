{{-- Nube con acabado de icono de Windows 7: silueta bombeada en todo el
     contorno, cuerpo degradado, brillo acristalado, sombra interior en la
     base y filo de luz. El índice $n hace únicos los identificadores,
     porque hay varias nubes en pantalla al mismo tiempo. --}}
@php($n = $n ?? 0)
@php($silueta = 'M35.5 72.7 A30.1 30.1 0 0 1 78.3 46.6 A37.8 37.8 0 0 1 141.1 42.6 A28.6 28.6 0 0 1 186.6 56.9 A21.5 21.5 0 0 1 210.1 84.1 A21.6 21.6 0 0 1 198.5 118.2 A26.5 26.5 0 0 1 159.0 138.1 A32.0 32.0 0 0 1 105.9 142.2 A32.8 32.8 0 0 1 53.4 127.1 A19.3 19.3 0 0 1 31.3 103.8 A18.9 18.9 0 0 1 35.5 72.7 Z')
<svg class="nube__forma" viewBox="0 0 240 180" aria-hidden="true" focusable="false">
    <defs>
        {{-- Cuerpo: del blanco al azul claro, para que el brillo se distinga --}}
        <linearGradient id="nube-cuerpo-{{ $n }}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stop-color="#ffffff"/>
            <stop offset="38%"  stop-color="#dcecfb"/>
            <stop offset="72%"  stop-color="#b3d3ef"/>
            <stop offset="100%" stop-color="#8fbde4"/>
        </linearGradient>

        {{-- Brillo acristalado de la mitad superior --}}
        <linearGradient id="nube-brillo-{{ $n }}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stop-color="#ffffff" stop-opacity="0.95"/>
            <stop offset="70%"  stop-color="#ffffff" stop-opacity="0.5"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.05"/>
        </linearGradient>

        {{-- Sombra interior de la base, que da volumen --}}
        <linearGradient id="nube-fondo-{{ $n }}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stop-color="#2f6ca8" stop-opacity="0"/>
            <stop offset="100%" stop-color="#1d4f80" stop-opacity="0.38"/>
        </linearGradient>

        <filter id="nube-sombra-{{ $n }}" x="-25%" y="-25%" width="150%" height="160%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#08264d" flood-opacity="0.5"/>
        </filter>

        <clipPath id="nube-recorte-{{ $n }}">
            <path d="{{ $silueta }}"/>
        </clipPath>
    </defs>

    <g filter="url(#nube-sombra-{{ $n }})">
        <path class="nube__cuerpo" d="{{ $silueta }}"
              fill="url(#nube-cuerpo-{{ $n }})"
              stroke="#4a7fb5" stroke-opacity="0.7" stroke-width="2"/>

        <g clip-path="url(#nube-recorte-{{ $n }})">
            {{-- Sombra interior en la mitad baja --}}
            <rect x="0" y="90" width="240" height="90" fill="url(#nube-fondo-{{ $n }})"/>

            {{-- Reflejo que cubre los bultos superiores --}}
            <ellipse cx="120" cy="52" rx="100" ry="46" fill="url(#nube-brillo-{{ $n }})"/>

            {{-- Filo interior de luz sobre todo el contorno --}}
            <path d="{{ $silueta }}" fill="none"
                  stroke="#ffffff" stroke-opacity="0.95" stroke-width="3"/>
        </g>
    </g>
</svg>
