<?php

namespace App\Services;

use Illuminate\Support\HtmlString;

/**
 * Convierte el formato que devuelve el modelo a HTML seguro.
 *
 * Claude responde con notación Markdown (**negritas**, *cursivas*, `código`),
 * que en una página web se vería como asteriscos sueltos. Aquí se traduce a
 * etiquetas HTML, siempre escapando primero el contenido para que un mensaje
 * no pueda inyectar marcado en la página.
 */
class Formato
{
    public static function enriquecer(?string $texto): HtmlString
    {
        $limpio = e((string) $texto);

        // Código entre acentos graves, antes que el resto, para que su
        // contenido no se reinterprete.
        $limpio = preg_replace('/`([^`\n]+)`/u', '<code>$1</code>', $limpio);

        // Negritas: **texto** o __texto__
        $limpio = preg_replace('/\*\*(?!\s)(.+?)(?<!\s)\*\*/us', '<strong>$1</strong>', $limpio);
        $limpio = preg_replace('/__(?!\s)(.+?)(?<!\s)__/us', '<strong>$1</strong>', $limpio);

        // Cursivas: *texto* o _texto_, sin tocar los asteriscos de viñeta
        $limpio = preg_replace('/(?<![\*\w])\*(?!\s)([^\*\n]+?)(?<!\s)\*(?![\*\w])/u', '<em>$1</em>', $limpio);
        $limpio = preg_replace('/(?<![_\w])_(?!\s)([^_\n]+?)(?<!\s)_(?![_\w])/u', '<em>$1</em>', $limpio);

        // Encabezados de Markdown: se quedan como negrita en su propia línea
        $limpio = preg_replace('/^\s{0,3}#{1,6}\s+(.+)$/um', '<strong>$1</strong>', $limpio);

        // Viñetas: guion o asterisco al inicio de línea
        $limpio = preg_replace('/^\s{0,3}[\*\-]\s+/um', '• ', $limpio);

        // Restos de marcado sin pareja. Solo se quitan los dobles: un
        // asterisco solitario puede ser una multiplicación, y en un tutor de
        // cálculo y programación eso no se puede borrar.
        $limpio = preg_replace('/\*{2,}/u', '', $limpio);

        return new HtmlString($limpio);
    }
}
