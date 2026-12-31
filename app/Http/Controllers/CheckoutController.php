<?php

namespace App\Http\Controllers;

use App\Actions\StartCheckout;
use App\Contracts\Purchasable;
use App\Enums\EnrollmentSource;
use App\Models\Course;
use App\Models\Plan;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Throwable;

class CheckoutController extends Controller
{
    public function __construct(private readonly StartCheckout $checkout) {}

    public function course(Request $request, Course $course): RedirectResponse
    {
        abort_unless($course->published_at && ! $course->isFree(), 404);

        $owned = $course->enrollments()->whereBelongsTo($request->user())
            ->whereIn('source', [EnrollmentSource::Purchase, EnrollmentSource::Free])->exists();

        return $owned ? to_route('learn.show', $course) : $this->start($request, $course);
    }

    public function plan(Request $request, Plan $plan): RedirectResponse
    {
        abort_unless($plan->is_active, 404);

        return $this->start($request, $plan);
    }

    private function start(Request $request, Model&Purchasable $item): RedirectResponse
    {
        try {
            return to_route('orders.show', $this->checkout->handle($request->user(), $item));
        } catch (Throwable $e) {
            report($e);
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Pembayaran belum bisa dibuat. Coba lagi beberapa saat lagi.']);

            return back();
        }
    }
}
