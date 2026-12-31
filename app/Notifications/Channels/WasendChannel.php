<?php

namespace App\Notifications\Channels;

use App\Models\User;
use App\Notifications\LmsNotification;
use App\Services\Wasend;

class WasendChannel
{
    public function __construct(private readonly Wasend $wasend) {}

    public function send(User $notifiable, LmsNotification $notification): void
    {
        $phone = $notifiable->routeNotificationForWasend();

        if ($phone && $this->wasend->isConfigured()) {
            $this->wasend->sendText($phone, $notification->toWasend($notifiable));
        }
    }
}
