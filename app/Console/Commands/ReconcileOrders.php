<?php

namespace App\Console\Commands;

use App\Actions\SettleOrder;
use App\Enums\OrderStatus;
use App\Models\Order;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('orders:reconcile')]
#[Description('Pastikan status akhir pesanan yang batas waktunya lewat, kalau-kalau webhook tidak sampai')]
class ReconcileOrders extends Command
{
    public function handle(SettleOrder $settle): void
    {
        Order::query()
            ->where('status', OrderStatus::Pending)
            ->where('expires_at', '<', now()->subMinutes(4))
            ->oldest('expires_at')
            // Sisakan kuota gateway (60 per menit) untuk pembeli yang sedang membayar.
            ->limit(20)
            ->get()
            ->each(fn (Order $order) => $settle->refresh($order));
    }
}
