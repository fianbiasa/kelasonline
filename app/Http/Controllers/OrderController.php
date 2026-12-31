<?php

namespace App\Http\Controllers;

use App\Actions\SettleOrder;
use App\Models\Course;
use App\Models\Order;
use App\Support\QrCode;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('orders/index', [
            'orders' => $request->user()->orders()->latest('id')->paginate(15)
                ->through(fn (Order $order): array => $this->present($order)),
        ]);
    }

    public function show(Request $request, Order $order, SettleOrder $settle): Response
    {
        abort_unless($order->user_id === $request->user()->id, 404);

        $settle->refresh($order);

        return Inertia::render('orders/show', [
            'order' => [
                ...$this->present($order),
                'qr' => $order->isPending() && $order->qris_string ? QrCode::dataUri($order->qris_string) : null,
                'checkout_url' => $order->isPending() ? $order->checkout_url : null,
                'retry_url' => $order->purchasable instanceof Course
                    ? route('courses.show', $order->purchasable)
                    : route('plans.index'),
                'learn_url' => $order->purchasable instanceof Course
                    ? route('learn.show', $order->purchasable)
                    : route('courses.index'),
            ],
        ]);
    }

    /** @return array<string, mixed> */
    private function present(Order $order): array
    {
        return [
            'code' => $order->code,
            'item_name' => $order->item_name,
            'amount' => $order->amount,
            'total' => $order->total ?? $order->amount,
            'status' => $order->status->value,
            'expires_at' => $order->expires_at?->toIso8601String(),
            'paid_at' => $order->paid_at?->toIso8601String(),
            'created_at' => $order->created_at?->toIso8601String(),
        ];
    }
}
