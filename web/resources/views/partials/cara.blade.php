{{-- Cara del chatbot junto a cada respuesta; sustituye a la estrella.
     El modo decide el color de los ojos.

     Las cuatro imágenes de cabeza (las dos caras quietas, las dos de habla y
     las dos de cambio de modo) comparten un lienzo de 300x200 con la cabeza
     siempre en el mismo sitio, así que todas encajan en esta caja sin que
     nada salte al intercambiarlas.

     Uso: @include('partials.cara', ['modo' => 'bardok']) --}}
@php($m = in_array($modo ?? 'bardok', ['bardok', 'levia', 'neutra'], true) ? $modo : 'bardok')
<span class="cara {{ $clase ?? '' }}" data-cara="{{ $m }}">
    <img class="cara__capa" src="{{ asset('img/ingebot-cara-'.$m.'.png') }}"
         alt="" width="300" height="200" draggable="false">
</span>
