<?php

namespace App\Console\Commands;

use App\Models\LiveSession;
use App\Models\Subscription;
use App\Models\User;
use App\Notifications\LiveSessionStarting;
use App\Notifications\SubscriptionEnding;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('lms:remind')]
#[Description('Ingatkan kelas live yang mulai dalam 1 jam dan langganan yang berakhir dalam 3 hari')]
class SendReminders extends Command
{
    public function handle(): void
    {
        LiveSession::query()
            ->with('course')
            ->whereNull('reminded_at')
            ->whereBetween('starts_at', [now(), now()->addHour()])
            ->whereRelation('course', 'published_at', '!=', null)
            ->each(function (LiveSession $session): void {
                $session->update(['reminded_at' => now()]);

                User::query()
                    ->whereHas('enrollments', fn ($query) => $query->where('course_id', $session->course_id))
                    ->lazyById()
                    ->filter(fn (User $user): bool => $user->canLearn($session->course))
                    ->each(fn (User $user) => $user->notify(new LiveSessionStarting($session)));
            });

        Subscription::query()
            ->with('user')
            ->whereNull('reminded_at')
            ->whereBetween('ends_at', [now(), now()->addDays(3)])
            ->each(function (Subscription $subscription): void {
                $subscription->update(['reminded_at' => now()]);

                // Lewati yang sudah diperpanjang.
                if ($subscription->user->activeSubscription()?->is($subscription)) {
                    $subscription->user->notify(new SubscriptionEnding($subscription));
                }
            });
    }
}
