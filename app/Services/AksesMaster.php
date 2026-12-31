<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class AksesMaster
{
    public function canLogin(): bool
    {
        return filled(config('services.aksesmaster.client_id')) && filled(config('services.aksesmaster.client_secret'));
    }

    public function canReport(): bool
    {
        return filled(config('services.aksesmaster.api_key'));
    }

    /**
     * Mengakhiri sesi di AksesMaster dan di semua aplikasi lain.
     */
    public function logoutUrl(string $returnTo): string
    {
        return config('services.aksesmaster.base_url').'/oauth/logout?'.http_build_query([
            'client_id' => config('services.aksesmaster.client_id'),
            'post_logout_redirect_uri' => $returnTo,
        ]);
    }

    /**
     * Kirim satu event. API ini tidak mendeteksi kiriman ganda, jadi pemanggil
     * wajib memastikan event yang sudah diterima tidak dikirim lagi.
     *
     * @param  array<string, mixed>  $event
     */
    public function sendEvent(array $event): void
    {
        Http::withToken((string) config('services.aksesmaster.api_key'))
            ->acceptJson()
            ->timeout(10)
            ->post(config('services.aksesmaster.base_url').'/api/v1/events', $event)
            ->throw();
    }
}
