<?php

namespace App\Support;

use Illuminate\Support\Str;

final class Markdown
{
    /**
     * HTML mentah dibuang, jadi hasilnya aman ditampilkan langsung.
     */
    public static function toHtml(?string $markdown): string
    {
        return Str::markdown((string) $markdown, ['html_input' => 'strip', 'allow_unsafe_links' => false]);
    }
}
