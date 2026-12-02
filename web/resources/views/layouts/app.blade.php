<!DOCTYPE html>
<html lang="es" data-theme="{{ $tema ?? 'light' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="theme-color" content="#2a21d6">
    <title>@yield('titulo', 'INGEBOT') · ITS Lerdo</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('css/ingebot.css') }}">
</head>
<body>
    @yield('cuerpo')

    <script>
        window.INGEBOT = {
            csrf: @json(csrf_token()),
            modo: @json($modo ?? ($perfil['modo'] ?? 'bardok')),
            avatar: @json($perfil['avatar'] ?? ''),
            rutaMensaje: @json($rutaMensaje ?? ''),
            rutaModo: @json(session()->has('ingebot.token') ? route('chat.modo') : ''),
            rutaTema: @json(session()->has('ingebot.token') ? route('chat.tema') : ''),
            img: @json(rtrim(asset('img'), '/').'/'),
            demo: false
        };
    </script>
    <script src="{{ asset('js/ingebot.js') }}" defer></script>
    @stack('scripts')
</body>
</html>
