<?php

namespace App\Http\Controllers;

use App\Enums\EnrollmentSource;
use App\Models\Course;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Mulai belajar tanpa membayar: kursus gratis, atau yang termasuk langganan aktif.
 */
class EnrollmentController extends Controller
{
    public function __invoke(Request $request, Course $course): RedirectResponse
    {
        $user = $request->user();
        abort_unless((bool) $course->published_at, 404);

        if (! $user->canLearn($course) || ! $course->enrollments()->whereBelongsTo($user)->exists()) {
            $source = match (true) {
                $course->isFree() => EnrollmentSource::Free,
                $course->in_subscription && $user->activeSubscription() !== null => EnrollmentSource::Subscription,
                default => null,
            };

            if ($source === null) {
                Inertia::flash('toast', ['type' => 'error', 'message' => 'Kursus ini perlu dibeli dulu, atau dibuka lewat langganan.']);

                return to_route('courses.show', $course);
            }

            $course->enrollments()->updateOrCreate(['user_id' => $user->id], ['source' => $source]);
        }

        return to_route('learn.show', $course);
    }
}
