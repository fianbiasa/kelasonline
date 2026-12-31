<?php

namespace App\Support;

/**
 * AksesMaster dan MultiQRIS memakai skema yang sama:
 * HMAC-SHA256 dari "{timestamp}.{body mentah}", dalam heksadesimal.
 */
final class WebhookSignature
{
    public const int TOLERANCE_SECONDS = 300;

    public static function isValid(?string $secret, string $timestamp, string $body, string $signature): bool
    {
        // Secret kosong berarti belum dikonfigurasi. Tanpa cek ini, siapa pun
        // bisa membuat tanda tangan yang sah dengan kunci kosong.
        if (blank($secret) || ! ctype_digit($timestamp)) {
            return false;
        }

        if (abs(time() - (int) $timestamp) > self::TOLERANCE_SECONDS) {
            return false;
        }

        return hash_equals(hash_hmac('sha256', $timestamp.'.'.$body, $secret), $signature);
    }
}
