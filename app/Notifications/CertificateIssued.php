<?php

namespace App\Notifications;

use App\Models\Certificate;
use App\Models\User;
use Illuminate\Notifications\Messages\MailMessage;

class CertificateIssued extends LmsNotification
{
    public function __construct(public Certificate $certificate) {}

    public function toMail(User $notifiable): MailMessage
    {
        return $this->mail($notifiable)
            ->subject("Sertifikat {$this->certificate->course_title}")
            ->line("Selamat, kamu sudah menyelesaikan **{$this->certificate->course_title}**. Sertifikatmu sudah terbit.")
            ->action('Lihat sertifikat', route('certificates.verify', $this->certificate));
    }

    public function toWasend(User $notifiable): string
    {
        return "Selamat {$notifiable->name}, kamu sudah menyelesaikan *{$this->certificate->course_title}*.\n\n"
            .'Sertifikatmu: '.route('certificates.verify', $this->certificate);
    }
}
