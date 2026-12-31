<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class Wasend
{
    public function isConfigured(): bool
    {
        return filled(config('services.wasend.api_key')) && filled(config('services.wasend.session'));
    }

    public function sendText(string $to, string $text): void
    {
        $response = Http::baseUrl((string) config('services.wasend.base_url'))
            ->withHeader('X-API-Key', (string) config('services.wasend.api_key'))
            ->acceptJson()
            ->timeout(15)
            ->post('/sessions/'.rawurlencode((string) config('services.wasend.session')).'/send/text', [
                'to' => $to,
                'text' => $text,
            ]);

        // 422 = nomor salah atau tidak terdaftar di WhatsApp. Mengulang tidak akan membantu.
        if ($response->unprocessableEntity()) {
            Log::warning('Wasend menolak pesan.', ['error' => $response->json('error')]);

            return;
        }

        $response->throw();
    }
}
