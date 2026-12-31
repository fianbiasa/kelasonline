<?php

namespace App\Actions;

use App\Enums\OrderStatus;
use App\Jobs\ReportOrderToSso;
use App\Models\Order;
use App\Notifications\PaymentReceived;
use App\Services\MultiQris;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

/**
 * Satu-satunya jalan sebuah pesanan berubah status. Aman dipanggil berkali-kali.
 */
class SettleOrder
{
    public function __construct(private readonly MultiQris $gateway) {}

    /**
     * Terapkan objek payment dari MultiQRIS (webhook atau hasil pengecekan).
     *
     * @param  array<string, mixed>  $payment
     */
    public function fromPayment(Order $order, array $payment): void
    {
        if (($payment['reference'] ?? null) !== $order->payment_reference || (int) ($payment['base_amount'] ?? 0) !== $order->amount) {
            Log::critical('Data pembayaran tidak cocok dengan pesanan.', ['order' => $order->code, 'reference' => $payment['reference'] ?? null]);

            return;
        }

        match ($payment['status'] ?? null) {
            'paid' => $this->markPaid($order, [
                'paid_at' => Date::parse($payment['paid_at'] ?? 'now')->setTimezone(config('app.timezone')),
                'provider_transaction_id' => $payment['provider_transaction_id'] ?? null,
                'paid_manually' => (bool) ($payment['paid_manually'] ?? false),
            ]),
            'expired' => $this->markExpired($order),
            default => null,
        };
    }

    public function manually(Order $order): void
    {
        $this->markPaid($order, ['paid_at' => now(), 'paid_manually' => true]);
    }

    /**
     * Tanyakan status terbaru ke gateway. Dibatasi, karena kuotanya 60 permintaan
     * per menit untuk seluruh situs, sementara halaman pembayaran terus menyegarkan diri.
     */
    public function refresh(Order $order): void
    {
        $interval = $this->gateway->canReceiveWebhooks() ? 60 : 10;

        if (! $order->isPending() || ! $order->payment_reference || ! Cache::add("order-refresh:{$order->id}", true, $interval)) {
            return;
        }

        try {
            $payment = $this->gateway->findPayment($order->payment_reference);
        } catch (Throwable $e) {
            report($e);

            return;
        }

        if ($payment === null) {
            $this->markExpired($order);
        } elseif ($payment['status'] !== 'expired' || $order->expires_at?->addMinutes(3)->isPast()) {
            // Bank kadang terlambat melapor, jadi "expired" baru dipercaya beberapa menit setelah batas waktu.
            $this->fromPayment($order, $payment);
        }

        $order->refresh();
    }

    /** @param array<string, mixed> $details */
    private function markPaid(Order $order, array $details): void
    {
        $settled = DB::transaction(function () use ($order, $details): ?Order {
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);

            // Pesanan expired tetap boleh lunas: MultiQRIS bisa mengirim payment.paid setelah payment.expired.
            if ($locked->status === OrderStatus::Paid) {
                return null;
            }

            $locked->update([...$details, 'status' => OrderStatus::Paid, 'qris_string' => null]);

            $item = $locked->purchasable ?? throw new RuntimeException("Barang pesanan {$locked->code} sudah tidak ada.");
            $item->grant($locked);

            return $locked;
        });

        if ($settled) {
            $settled->user->notify(new PaymentReceived($settled));
            ReportOrderToSso::dispatch($settled);
        }
    }

    private function markExpired(Order $order): void
    {
        Order::query()->whereKey($order->id)->where('status', OrderStatus::Pending)
            ->update(['status' => OrderStatus::Expired, 'qris_string' => null]);
    }
}
