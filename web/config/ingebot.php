<?php

return [

    'version' => '1.1',

    // Dominio del correo institucional aceptado en el login.
    'dominio' => env('INGEBOT_DOMINIO', 'itslerdo.edu.mx'),

    // Backend REST (Node + Express). Es la única fuente de datos de la app.
    'api' => [
        'url'     => env('INGEBOT_API_URL', 'http://localhost:3000'),
        'timeout' => (int) env('INGEBOT_API_TIMEOUT', 30),
    ],

    // Minutos que se conserva en caché el catálogo de asignaturas y temas.
    // Conviene mantenerlo bajo mientras se carga contenido en la base: con un
    // valor alto, la interfaz sigue mostrando los temas anteriores aunque la
    // base ya esté actualizada.
    'cache_catalogo' => (int) env('INGEBOT_CACHE_CATALOGO', 5),

    'modos' => ['bardok', 'levia'],

    // Créditos de la pantalla "Acerca de".
    'creditos' => [
        ['nombre' => 'Alan Levi Floriano Guajardo',          'rol' => 'Interfaz y experiencia de usuario'],
        ['nombre' => 'Cristopher Enrique Dsamper Zamarripa', 'rol' => 'API REST y base de datos'],
        ['nombre' => 'Dra. Karla Verónica Rodriguez Lozano', 'rol' => 'Asesoría académica'],
        ['nombre' => 'Dra. María Guadalupe Flores Luevanos', 'rol' => 'Asesoría académica'],
    ],
];
