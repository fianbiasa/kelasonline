<?php

namespace App\Http\Controllers\Admin;

use App\Actions\SettleOrder;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $status = OrderStatus::tryFrom($request->string('status')->toString());
        $search = trim($request->string('q')->toString());

        return Inertia::render('admin/orders', [
            'orders' => Order::query()->with('user')
                ->when($status, fn ($query) => $query->where('status', $status))
                ->when($search, fn ($query) => $query->where(fn ($query) => $query
                    ->where('code', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($query) => $query->whereAny(['name', 'email'], 'like', "%{$search}%"))))
                ->latest('id')->paginate(25)->withQueryString()
                ->through(fn (Order $order): array => [
                    ...$order->only(['code', 'item_name', 'paid_manually']),
                    'total' => $order->total ?? $order->amount,
                    'status' => $order->status->value,
                    'user' => $order->user->only(['name', 'email']),
                    'created_at' => $order->created_at?->toIso8601String(),
                ]),
            'filters' => ['q' => $search, 'status' => $status->value ?? ''],
        ]);
    }

    /**
     * Untuk uang yang sudah masuk tapi tidak terdeteksi otomatis.
     */
    public function markPaid(Order $order, SettleOrder $settle): RedirectResponse
    {
        $settle->manually($order);
        Inertia::flash('toast', ['type' => 'success', 'message' => "Pesanan {$order->code} ditandai lunas."]);

        return back();
    }
}
