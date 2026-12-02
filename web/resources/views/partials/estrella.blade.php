{{-- Avatar del chatbot. Uso: @include('partials.estrella', ['tam' => 40]) --}}
<svg class="estrella {{ $clase ?? '' }}" viewBox="0 0 100 100" width="{{ $tam ?? 32 }}" height="{{ $tam ?? 32 }}" aria-hidden="true" focusable="false">
    <path d="M50 2 61.2 34.6 95.6 35.2 68.1 55.9 78.2 88.8 50 69 21.8 88.8 31.9 55.9 4.4 35.2 38.8 34.6Z"/>
</svg>
