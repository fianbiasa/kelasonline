<?php

namespace App\Services;

class BunnyStream
{
    private const int LINK_LIFETIME_SECONDS = 4 * 3600;

    /**
     * Alamat pemutar bertanda tangan. Link yang disebar siswa mati sendiri setelah beberapa jam.
     *
     * @see https://bunny.net/docs/stream/token-authentication
     */
    public function embedUrl(?string $videoId): ?string
    {
        $library = config('services.bunny.library_id');

        if (blank($videoId) || blank($library)) {
            return null;
        }

        $url = config('services.bunny.embed_url')."/{$library}/{$videoId}";
        $key = config('services.bunny.token_key');

        if (blank($key)) {
            return $url;
        }

        $expires = time() + self::LINK_LIFETIME_SECONDS;

        return $url.'?'.http_build_query([
            'token' => hash('sha256', $key.$videoId.$expires),
            'expires' => $expires,
        ]);
    }
}
