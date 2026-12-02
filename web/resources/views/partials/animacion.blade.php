{{-- Animación del personaje, con respaldo. El navegador toma el WebP, que
     guarda transparencia suave en los bordes, y cae al GIF si no lo entiende.
     La altura se fija con --alto, igual que en partials.personaje, para que
     ambos se puedan intercambiar sin tocar el resto de la hoja de estilos.

     Uso: @include('partials.animacion', ['nombre' => 'ingebot-personaje', 'alto' => 210]) --}}
@php($nombre = $nombre ?? 'ingebot-personaje')
<picture class="animacion">
    <source srcset="{{ asset('img/'.$nombre.'.webp') }}" type="image/webp">
    <img class="personaje {{ $clase ?? '' }}"
         src="{{ asset('img/'.$nombre.'.gif') }}"
         data-quieto="{{ asset('img/'.($quieto ?? $nombre).'.png') }}"
         alt="{{ $alt ?? 'Personaje de IngeBot' }}"
         style="--alto: {{ $alto ?? 150 }}px;"
         draggable="false">
</picture>
