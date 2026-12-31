<?php

namespace App\Jobs;

use App\Models\Order;
use App\Models\Plan;
use App\Services\AksesMaster;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Laporkan pesanan lunas supaya produk dan pendapatannya tercatat di AksesMaster.
 */
class ReportOrderToSso implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public int $tries = 5;

    public function __construct(public Order $order) {}

    public function uniqueId(): string
    {
        return (string) $this->order->id;
    }

    /** @return list<int> */
    public function backoff(): array
    {
        return [60, 300, 1800, 7200];
    }

    public function handle(AksesMaster $sso): void
    {
        $order = $this->order->refresh();

        if (! $sso->canReport() || $order->reported_at || ! $order->purchasable) {
            return;
        }

        $event = [
            'type' => 'order.paid',
            'email' => $order->user->email,
            'name' => $order->user->name,
            'external_id' => (string) $order->user_id,
            'product' => $order->purchasable->toSsoProduct(),
            'amount' => $order->total ?? $order->amount,
            'reference' => $order->code,
            'occurred_at' => $order->paid_at?->toIso8601String(),
        ];

        if ($order->purchasable instanceof Plan) {
            $isRenewal = $order->user->subscriptions()->where('order_id', '<', $order->id)->exists();
            $event['type'] = $isRenewal ? 'subscription.renewed' : 'subscription.started';
            $event['expires_at'] = $order->subscription?->ends_at->toIso8601String();
        }

        $sso->sendEvent($event);

        $order->update(['reported_at' => now()]);
    }
}
