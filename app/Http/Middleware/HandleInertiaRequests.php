<?php

namespace App\Http\Middleware;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user()?->only(['id', 'name', 'email', 'avatar', 'is_admin']),
            ],
            'subscribed' => fn (): bool => $request->user()?->activeSubscription() !== null,
            'notifications' => fn (): ?array => $request->user() ? $this->notifications($request->user()) : null,
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * @return array{unread: int, items: list<array<string, mixed>>}
     */
    private function notifications(User $user): array
    {
        return [
            'unread' => $user->unreadNotifications()->count(),
            'items' => array_values($user->notifications()->limit(6)->get()->map(fn (DatabaseNotification $item): array => [
                'id' => $item->id,
                'title' => $item->data['title'],
                'body' => $item->data['body'],
                'read' => $item->read_at !== null,
                'created_at' => $item->created_at?->toIso8601String(),
            ])->all()),
        ];
    }
}
