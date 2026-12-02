{{-- Personaje de IngeBot, de cuerpo completo.
     Uso: @include('partials.personaje', ['alto' => 120, 'clase' => 'personaje--nucleo']) --}}
<img class="personaje {{ $clase ?? '' }}"
     src="{{ asset('img/ingebot-personaje.png') }}"
     alt="Personaje de IngeBot"
     width="551" height="760"
     style="--alto: {{ $alto ?? 120 }}px;"
     draggable="false">
