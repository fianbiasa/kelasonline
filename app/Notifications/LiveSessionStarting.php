<?php

namespace App\Notifications;

use App\Models\LiveSession;
use App\Models\User;
use Illuminate\Notifications\Messages\MailMessage;

class LiveSessionStarting extends LmsNotification
{
    public function __construct(public LiveSession $session) {}

    public function toMail(User $notifiable): MailMessage
    {
        return $this->mail($notifiable)
            ->subject("Kelas live pukul {$this->time()}: {$this->session->title}")
            ->line("Kelas live **{$this->session->title}** ({$this->session->course->title}) dimulai hari ini pukul {$this->time()}.")
            ->action('Buka kelas', route('learn.show', $this->session->course));
    }

    public function toDatabase(User $notifiable): array
    {
        return [
            'title' => "Kelas live pukul {$this->time()}",
            'body' => $this->session->title,
            'url' => route('learn.show', $this->session->course, absolute: false),
        ];
    }

    public function toWasend(User $notifiable): string
    {
        return "Halo {$notifiable->name}, kelas live *{$this->session->title}* dimulai pukul {$this->time()}.\n\n"
            .'Link masuk ada di: '.route('learn.show', $this->session->course);
    }

    private function time(): string
    {
        return $this->session->starts_at->format('H.i').' WIB';
    }
}
