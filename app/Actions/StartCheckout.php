<?php

namespace App\Actions;

use App\Contracts\Purchasable;
use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\User;
use App\Services\MultiQris;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Date;
use Throwable;

class StartCheckout
{
    public function __construct(private readonly MultiQris $gateway) {}

    /**
     * @throws Throwable kalau gateway tidak bisa membuat pembayaran
     */
    public function handle(User $user, Model&Purchasable $item): Order
    {
        // QR yang masih berlaku dipakai lagi, supaya klik "Beli" berulang tidak menumpuk pesanan.
        $existing = $user->orders()
            ->where('purchasable_type', $item->getMorphClass())
            ->where('purchasable_id', $item->getKey())
            ->where('status', OrderStatus::Pending)
            ->where('amount', $item->purchasePrice())
            ->where('expires_at', '>', now()->addMinutes(2))
            ->latest('id')
            ->first();

        if ($existing) {
            return $existing;
        }

        $order = $user->orders()->create([
            'code' => Order::newCode(),
            'purchasable_type' => $item->getMorphClass(),
            'purchasable_id' => $item->getKey(),
            'item_name' => $item->purchaseName(),
            'amount' => $item->purchasePrice(),
            'status' => OrderStatus::Pending,
        ]);

        try {
            $payment = $this->gateway->createPayment($order);

            $order->update([
                'payment_reference' => $payment['reference'],
                'total' => $payment['amount'],
                'qris_string' => $payment['qris_string'],
                'checkout_url' => $payment['checkout_url'],
                'expires_at' => Date::parse($payment['expires_at'])->setTimezone(config('app.timezone')),
            ]);
        } catch (Throwable $e) {
            // Pembeli belum melihat QR-nya, jadi pesanan ini tidak mungkin dibayar.
            $order->delete();

            throw $e;
        }

        return $order;
    }
}
