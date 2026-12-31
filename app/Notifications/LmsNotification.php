<?php

namespace App\Notifications;

use App\Models\User;
use App\Notifications\Channels\WasendChannel;
use App\Services\Wasend;
use DateTimeInterface;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Queue\Middleware\RateLimited;
use Symfony\Component\Mime\Email;

/**
 * Masuk ke lonceng di dashboard dan email, juga WhatsApp kalau nomornya terverifikasi.
 */
abstract class LmsNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public int $maxExceptions = 4;

    abstract public function toWasend(User $notifiable): string;

    /**
     * Isi lonceng. Alamatnya relatif supaya tetap benar kalau domainnya berubah.
     *
     * @return array{title: string, body: string, url: string}
     */
    abstract public function toDatabase(User $notifiable): array;

    /** @return list<string> */
    public function via(User $notifiable): array
    {
        return $notifiable->routeNotificationForWasend() && app(Wasend::class)->isConfigured()
            ? ['database', 'mail', WasendChannel::class]
            : ['database', 'mail'];
    }

    /** @return list<object> */
    public function middleware(object $notifiable, string $channel): array
    {
        return $channel === WasendChannel::class ? [new RateLimited('wasend')] : [];
    }

    /** @return list<int> */
    public function backoff(): array
    {
        return [60, 300, 1800];
    }

    public function retryUntil(): DateTimeInterface
    {
        return now()->addHours(6);
    }

    protected function mail(User $notifiable): MailMessage
    {
        return (new MailMessage)
            ->greeting("Halo {$notifiable->name},")
            ->salutation('Salam, '.config('app.name'))
            // Tanpa header ini Kirim.id memperlakukan email sebagai marketing dan menambah footer berhenti langganan.
            ->withSymfonyMessage(fn (Email $message) => $message->getHeaders()->addTextHeader('X-Kirim-Type', 'transactional'));
    }
}
