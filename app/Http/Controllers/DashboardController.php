<?php

namespace App\Http\Controllers;

use App\Http\Presenters\CoursePresenter;
use App\Models\Enrollment;
use App\Models\LiveSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $enrollments = $user->enrollments()
            ->with(['course' => fn ($query) => $query->with('category')->withCount('lessons')])
            ->latest('updated_at')->get();

        $done = DB::table('lesson_completions')
            ->join('lessons', 'lessons.id', '=', 'lesson_completions.lesson_id')
            ->join('sections', 'sections.id', '=', 'lessons.section_id')
            ->where('lesson_completions.user_id', $user->id)
            ->groupBy('sections.course_id')
            ->selectRaw('sections.course_id, count(*) as total')
            ->pluck('total', 'course_id');

        $hasSubscription = $user->activeSubscription();

        return Inertia::render('dashboard', [
            'courses' => $enrollments->map(fn (Enrollment $enrollment): array => [
                ...CoursePresenter::card($enrollment->course),
                'done_count' => (int) ($done[$enrollment->course_id] ?? 0),
                'completed' => $enrollment->completed_at !== null,
                'locked' => ! $user->canLearn($enrollment->course),
            ]),
            'liveSessions' => LiveSession::query()->with('course')
                ->whereIn('course_id', $enrollments->pluck('course_id'))
                ->where('starts_at', '>', now()->subHours(3))
                ->orderBy('starts_at')->limit(5)->get()
                ->filter(fn (LiveSession $session): bool => $session->endsAt()->isFuture())
                ->map(fn (LiveSession $session): array => [
                    ...CoursePresenter::live($session),
                    'course' => $session->course->only(['title', 'slug']),
                ])->values(),
            'subscriptionEndsAt' => $hasSubscription?->ends_at->toIso8601String(),
        ]);
    }
}
