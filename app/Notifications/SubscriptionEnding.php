<?php

namespace App\Notifications;

use App\Models\Subscription;
use App\Models\User;
use Illuminate\Notifications\Messages\MailMessage;

class SubscriptionEnding extends LmsNotification
{
    public function __construct(public Subscription $subscription) {}

    public function toMail(User $notifiable): MailMessage
    {
        return $this->mail($notifiable)
            ->subject("Langgananmu berakhir {$this->date()}")
            ->line("Langgananmu berakhir pada {$this->date()}. Perpanjang sebelum tanggal itu supaya kamu tetap bisa membuka materinya.")
            ->line('Sisa hari yang ada tidak hangus: masa aktif baru dihitung setelah yang lama habis.')
            ->action('Perpanjang langganan', route('plans.index'));
    }

    public function toDatabase(User $notifiable): array
    {
        return [
            'title' => 'Langganan hampir habis',
            'body' => "Berakhir {$this->date()}",
            'url' => route('plans.index', absolute: false),
        ];
    }

    public function toWasend(User $notifiable): string
    {
        return "Halo {$notifiable->name}, langgananmu berakhir pada {$this->date()}.\n\nPerpanjang di: ".route('plans.index');
    }

    private function date(): string
    {
        return $this->subscription->ends_at->translatedFormat('j F Y');
    }
}
