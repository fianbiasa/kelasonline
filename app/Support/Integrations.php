<?php

namespace App\Support;

use App\Services\AksesMaster;
use App\Services\Wasend;

/**
 * Status kunci layanan luar. Isi kuncinya tidak pernah dikirim ke browser, hanya sudah terisi atau belum.
 */
final readonly class Integrations
{
    public function __construct(private AksesMaster $sso, private Wasend $wasend) {}

    /** @return list<array{name: string, ready: bool, keys: string}> */
    public function all(): array
    {
        return [
            ['name' => 'Login AksesMaster', 'ready' => $this->sso->canLogin(), 'keys' => 'AKSESMASTER_CLIENT_ID, AKSESMASTER_CLIENT_SECRET'],
            ['name' => 'Laporan ke AksesMaster', 'ready' => $this->sso->canReport(), 'keys' => 'AKSESMASTER_API_KEY'],
            ['name' => 'Logout serentak', 'ready' => filled(config('services.aksesmaster.webhook_secret')), 'keys' => 'AKSESMASTER_WEBHOOK_SECRET'],
            ['name' => 'Pembayaran MultiQRIS', 'ready' => filled(config('services.multiqris.api_key')) && filled(config('services.multiqris.webhook_secret')), 'keys' => 'MULTIQRIS_API_KEY, MULTIQRIS_WEBHOOK_SECRET'],
            ['name' => 'Email Kirim.id', 'ready' => config('mail.default') === 'smtp' && filled(config('mail.mailers.smtp.password')), 'keys' => 'MAIL_MAILER=smtp, MAIL_USERNAME, MAIL_PASSWORD'],
            ['name' => 'WhatsApp Wasend', 'ready' => $this->wasend->isConfigured(), 'keys' => 'WASEND_API_KEY, WASEND_SESSION'],
            ['name' => 'Video Bunny Stream', 'ready' => filled(config('services.bunny.library_id')) && filled(config('services.bunny.token_key')), 'keys' => 'BUNNY_LIBRARY_ID, BUNNY_TOKEN_KEY'],
        ];
    }

    public function missing(): int
    {
        return count(array_filter($this->all(), fn (array $item): bool => ! $item['ready']));
    }
}
