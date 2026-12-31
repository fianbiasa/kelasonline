<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\Subscription;
use App\Models\User;
use App\Services\AksesMaster;
use App\Services\Wasend;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(AksesMaster $sso, Wasend $wasend): Response
    {
        $paid = Order::query()->where('status', OrderStatus::Paid)->where('paid_at', '>', now()->subDays(30));

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'revenue' => (int) (clone $paid)->sum('total'),
                'orders' => (clone $paid)->count(),
                'users' => User::query()->count(),
                'enrollments' => Enrollment::query()->count(),
                'subscribers' => Subscription::query()->active()->distinct()->count('user_id'),
                'certificates' => Certificate::query()->count(),
            ],
            'recentOrders' => Order::query()->with('user')->where('status', OrderStatus::Paid)->latest('paid_at')->limit(6)->get()
                ->map(fn (Order $order): array => [
                    'code' => $order->code,
                    'user' => $order->user->name,
                    'item_name' => $order->item_name,
                    'total' => $order->total ?? $order->amount,
                    'paid_at' => $order->paid_at?->toIso8601String(),
                ]),
            // Isi kuncinya tidak pernah dikirim ke browser, hanya sudah terisi atau belum.
            'integrations' => [
                ['name' => 'Login AksesMaster', 'ready' => $sso->canLogin(), 'keys' => 'AKSESMASTER_CLIENT_ID, AKSESMASTER_CLIENT_SECRET'],
                ['name' => 'Laporan ke AksesMaster', 'ready' => $sso->canReport(), 'keys' => 'AKSESMASTER_API_KEY'],
                ['name' => 'Logout serentak', 'ready' => filled(config('services.aksesmaster.webhook_secret')), 'keys' => 'AKSESMASTER_WEBHOOK_SECRET'],
                ['name' => 'Pembayaran MultiQRIS', 'ready' => filled(config('services.multiqris.api_key')) && filled(config('services.multiqris.webhook_secret')), 'keys' => 'MULTIQRIS_API_KEY, MULTIQRIS_WEBHOOK_SECRET'],
                ['name' => 'Email Kirim.id', 'ready' => config('mail.default') === 'smtp' && filled(config('mail.mailers.smtp.password')), 'keys' => 'MAIL_MAILER=smtp, MAIL_USERNAME, MAIL_PASSWORD'],
                ['name' => 'WhatsApp Wasend', 'ready' => $wasend->isConfigured(), 'keys' => 'WASEND_API_KEY, WASEND_SESSION'],
                ['name' => 'Video Bunny Stream', 'ready' => filled(config('services.bunny.library_id')) && filled(config('services.bunny.token_key')), 'keys' => 'BUNNY_LIBRARY_ID, BUNNY_TOKEN_KEY'],
            ],
        ]);
    }
}
