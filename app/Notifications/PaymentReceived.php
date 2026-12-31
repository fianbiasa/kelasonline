<?php

namespace App\Notifications;

use App\Models\Order;
use App\Models\User;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Number;

class PaymentReceived extends LmsNotification
{
    public function __construct(public Order $order) {}

    public function toMail(User $notifiable): MailMessage
    {
        return $this->mail($notifiable)
            ->subject("Pembayaran diterima: {$this->order->item_name}")
            ->line("Pembayaranmu sebesar {$this->amount()} untuk **{$this->order->item_name}** sudah kami terima.")
            ->line("Nomor pesanan: {$this->order->code}")
            ->action('Mulai belajar', route('dashboard'));
    }

    public function toDatabase(User $notifiable): array
    {
        return [
            'title' => 'Pembayaran diterima',
            'body' => "{$this->order->item_name}, {$this->amount()}",
            'url' => route('orders.show', $this->order, absolute: false),
        ];
    }

    public function toWasend(User $notifiable): string
    {
        return "Halo {$notifiable->name}, pembayaran {$this->amount()} untuk *{$this->order->item_name}* sudah kami terima.\n\n"
            ."Pesanan: {$this->order->code}\nMulai belajar: ".route('dashboard');
    }

    private function amount(): string
    {
        return 'Rp'.Number::format($this->order->total ?? $this->order->amount, locale: 'id');
    }
}
