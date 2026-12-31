<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Menerima Video ID Bunny Stream, atau alamat apa pun yang memuatnya.
 */
class BunnyVideo implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (self::extractId((string) $value) === null) {
            $fail('Isi dengan Video ID dari Bunny Stream, atau tempel link videonya.');
        }
    }

    public static function extractId(?string $value): ?string
    {
        return preg_match('/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i', (string) $value, $match) === 1
            ? strtolower($match[0])
            : null;
    }
}
