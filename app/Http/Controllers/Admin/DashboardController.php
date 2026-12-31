<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Enums\PhotoSlot;
use App\Http\Controllers\Controller;
use App\Http\Presenters\CoursePresenter;
use App\Models\Course;
use App\Models\LiveSession;
use App\Models\Order;
use App\Models\Subscription;
use App\Models\User;
use App\Support\Integrations;
use App\Support\SiteContent;
use App\Support\Trend;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    private const int DAYS = 30;

    public function __invoke(SiteContent $content, Integrations $integrations): Response
    {
        $since = CarbonImmutable::today()->subDays(self::DAYS - 1);
        $payments = $this->payments($since->min(CarbonImmutable::today()->startOfMonth()->subMonths(5)));
        $recent = $payments->filter(fn (array $row): bool => $row['at']->greaterThanOrEqualTo($since));
        $signups = Trend::ones(User::query()->where('created_at', '>=', $since)->pluck('created_at'));
        $pending = Order::query()->where('status', OrderStatus::Pending)->where('expires_at', '>', now())->count();
        $sessions = LiveSession::query()->with('course')->where('starts_at', '>=', now()->startOfMonth())
            ->orderBy('starts_at')->limit(60)->get();

        return Inertia::render('admin/dashboard', [
            'photo' => $content->photo(PhotoSlot::Greeting),
            'stats' => [
                'revenue' => ['value' => $recent->sum('value'), 'trend' => Trend::daily($recent, self::DAYS)],
                'orders' => ['value' => $recent->count(), 'trend' => Trend::daily(Trend::ones($recent->pluck('at')), self::DAYS)],
                'signups' => ['value' => $signups->count(), 'total' => User::query()->count(), 'trend' => Trend::daily($signups, self::DAYS)],
                'subscribers' => $this->subscribers(),
            ],
            'pendingOrders' => $pending,
            'monthlyRevenue' => Trend::monthly($payments, 6),
            'orderStatus' => $this->orderStatus($since),
            'recentOrders' => Order::query()->with('user')->where('status', OrderStatus::Paid)->latest('paid_at')->limit(5)->get()
                ->map(fn (Order $order): array => [
                    'code' => $order->code,
                    'user' => $order->user->name,
                    'item_name' => $order->item_name,
                    'total' => $order->total ?? $order->amount,
                    'paid_at' => $order->paid_at?->toIso8601String(),
                ]),
            'popularCourses' => Course::query()->published()->with('category')->withCount(['lessons', 'enrollments'])
                ->orderByDesc('enrollments_count')->orderBy('title')->limit(4)->get()
                ->map(fn (Course $course): array => [
                    ...CoursePresenter::card($course),
                    'enrollments_count' => $course->enrollments_count,
                ]),
            'latestUsers' => User::query()->latest('id')->limit(4)->get()
                ->map(fn (User $user): array => [
                    ...$user->only(['id', 'name', 'avatar']),
                    'joined_at' => $user->created_at?->toIso8601String(),
                ]),
            'sessions' => $sessions->map(fn (LiveSession $session): array => [
                ...CoursePresenter::live($session),
                'course' => $session->course->title,
                'url' => route('admin.courses.edit', $session->course, absolute: false),
            ]),
            'reminders' => $this->reminders($integrations, $pending),
        ]);
    }

    /** @return Collection<int, array{at: CarbonImmutable, value: int}> */
    private function payments(CarbonImmutable $since): Collection
    {
        return Order::query()->where('status', OrderStatus::Paid)->where('paid_at', '>=', $since)
            ->get(['id', 'paid_at', 'total', 'amount'])
            ->map(fn (Order $order): array => ['at' => $order->paid_at ?? $since, 'value' => $order->total ?? $order->amount])
            ->values()->toBase();
    }

    /** @return array{value: int, trend: list<array{label: string, value: int}>} */
    private function subscribers(): array
    {
        $periods = Subscription::query()->where('ends_at', '>', now()->subWeeks(8))->get(['id', 'user_id', 'starts_at', 'ends_at']);

        $trend = [];
        for ($back = 7; $back >= 0; $back--) {
            $moment = now()->subWeeks($back);
            $trend[] = [
                'label' => $moment->translatedFormat('j M'),
                'value' => $periods->filter(fn (Subscription $period): bool => $period->starts_at <= $moment && $period->ends_at > $moment)
                    ->unique('user_id')->count(),
            ];
        }

        return ['value' => $trend[7]['value'], 'trend' => $trend];
    }

    /** @return array{paid: int, pending: int, expired: int} */
    private function orderStatus(CarbonImmutable $since): array
    {
        $counts = Order::query()->where('created_at', '>=', $since)->toBase()
            ->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return [
            'paid' => (int) ($counts[OrderStatus::Paid->value] ?? 0),
            'pending' => (int) ($counts[OrderStatus::Pending->value] ?? 0),
            'expired' => (int) ($counts[OrderStatus::Expired->value] ?? 0),
        ];
    }

    /** @return list<array{type: string, title: string, body: string, url: string}> */
    private function reminders(Integrations $integrations, int $pending): array
    {
        $reminders = [];

        if ($pending > 0) {
            $reminders[] = [
                'type' => 'payment',
                'title' => "{$pending} pesanan menunggu dibayar",
                'body' => 'Tandai lunas kalau dibayar di luar QRIS',
                'url' => route('admin.orders.index', absolute: false),
            ];
        }

        $missing = $integrations->missing();
        if ($missing > 0) {
            $reminders[] = [
                'type' => 'settings',
                'title' => "{$missing} layanan belum tersambung",
                'body' => 'Lihat kunci yang masih kosong',
                'url' => route('admin.settings.index', absolute: false),
            ];
        }

        $drafts = Course::query()->whereNull('published_at')->count();
        if ($drafts > 0) {
            $reminders[] = [
                'type' => 'course',
                'title' => "{$drafts} kursus masih draf",
                'body' => 'Belum tampil di katalog',
                'url' => route('admin.courses.index', absolute: false),
            ];
        }

        return $reminders;
    }
}
