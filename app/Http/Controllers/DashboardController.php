<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Enums\PhotoSlot;
use App\Http\Presenters\CoursePresenter;
use App\Models\Enrollment;
use App\Models\LiveSession;
use App\Models\Order;
use App\Models\QuizAttempt;
use App\Models\Subscription;
use App\Models\User;
use App\Support\SiteContent;
use App\Support\Trend;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request, SiteContent $content): Response
    {
        $user = $request->user();
        $courses = $this->enrolledCourses($user);
        $subscription = $user->activeSubscription();
        $sessions = LiveSession::query()->with('course')
            ->whereRelation('course.enrollments', 'user_id', $user->id)
            ->where('starts_at', '>=', now()->startOfMonth())
            ->orderBy('starts_at')->limit(60)->get();

        return Inertia::render('dashboard', [
            'photo' => $content->photo(PhotoSlot::Greeting),
            'stats' => $this->stats($user, $courses),
            'activity' => Trend::weekly($this->completions($user, 8 * 7), 8),
            'courses' => $courses->take(4)->values(),
            'quizzes' => QuizAttempt::query()->with('lesson.section.course')->whereBelongsTo($user)
                ->latest('id')->limit(4)->get()
                ->map(fn (QuizAttempt $attempt): array => [
                    'id' => $attempt->id,
                    'title' => $attempt->lesson->title,
                    'course' => $attempt->lesson->section->course->only(['title', 'slug']),
                    'lesson_id' => $attempt->lesson_id,
                    'score' => $attempt->score,
                    'passed' => $attempt->passed,
                ]),
            'sessions' => $sessions->map(fn (LiveSession $session): array => [
                ...CoursePresenter::live($session),
                'course' => $session->course->title,
                'url' => route('learn.show', $session->course, absolute: false),
            ]),
            'reminders' => $this->reminders($user, $courses, $sessions, $subscription),
            'subscriptionEndsAt' => $subscription?->ends_at->toIso8601String(),
        ]);
    }

    public function courses(Request $request): Response
    {
        return Inertia::render('my-courses', [
            'courses' => $this->enrolledCourses($request->user()),
            'subscriptionEndsAt' => $request->user()->activeSubscription()?->ends_at->toIso8601String(),
        ]);
    }

    /**
     * Kursus yang diikuti beserta progresnya, yang terakhir dibuka lebih dulu.
     *
     * @return Collection<int, non-empty-array<string, mixed>>
     */
    private function enrolledCourses(User $user): Collection
    {
        $done = DB::table('lesson_completions')
            ->join('lessons', 'lessons.id', '=', 'lesson_completions.lesson_id')
            ->join('sections', 'sections.id', '=', 'lessons.section_id')
            ->where('lesson_completions.user_id', $user->id)
            ->groupBy('sections.course_id')
            ->selectRaw('sections.course_id, count(*) as total')
            ->pluck('total', 'course_id');

        return $user->enrollments()
            ->with(['course' => fn ($query) => $query->with('category')->withCount('lessons')])
            ->latest('updated_at')->get()
            ->map(fn (Enrollment $enrollment): array => [
                ...CoursePresenter::card($enrollment->course),
                'done_count' => (int) ($done[$enrollment->course_id] ?? 0),
                'completed' => $enrollment->completed_at !== null,
                'locked' => ! $user->canLearn($enrollment->course),
            ]);
    }

    /**
     * @param  Collection<int, non-empty-array<string, mixed>>  $courses
     * @return array<string, mixed>
     */
    private function stats(User $user, Collection $courses): array
    {
        $since = now()->startOfWeek()->subWeeks(7);
        $best = QuizAttempt::query()->whereBelongsTo($user)->groupBy('lesson_id')->selectRaw('max(score) as best')->pluck('best');
        $certificates = $user->certificates()->pluck('issued_at');
        $growth = fn (Collection $dates, int $total): array => Trend::cumulative(
            Trend::weekly(Trend::ones($dates->filter(fn ($date): bool => $date >= $since)), 8),
            $total,
        );

        return [
            'courses' => [
                'value' => $courses->count(),
                'completed' => $courses->where('completed', true)->count(),
                'trend' => $growth($user->enrollments()->pluck('created_at'), $courses->count()),
            ],
            'lessons' => [
                'value' => (int) $courses->sum('done_count'),
                'total' => (int) $courses->sum('lessons_count'),
                'trend' => Trend::daily($this->completions($user, 14), 14),
            ],
            'quiz' => [
                'value' => $best->isEmpty() ? null : (int) round($best->avg()),
                'count' => $best->count(),
                'trend' => QuizAttempt::query()->whereBelongsTo($user)->latest('id')->limit(10)->get(['id', 'score', 'created_at'])
                    ->reverse()->values()->map(fn (QuizAttempt $attempt): array => [
                        'label' => $attempt->created_at?->translatedFormat('j M') ?? '',
                        'value' => $attempt->score,
                    ]),
            ],
            'certificates' => [
                'value' => $certificates->count(),
                'trend' => $growth($certificates, $certificates->count()),
            ],
        ];
    }

    /** @return Collection<int, array{at: CarbonInterface, value: int}> */
    private function completions(User $user, int $days): Collection
    {
        return Trend::ones($user->completions()->where('created_at', '>=', today()->subDays($days))->pluck('created_at'));
    }

    /**
     * Hal yang memang perlu dikerjakan, paling mendesak lebih dulu.
     *
     * @param  Collection<int, non-empty-array<string, mixed>>  $courses
     * @param  Collection<int, LiveSession>  $sessions
     * @return list<array{type: string, title: string, body: string, url: string}>
     */
    private function reminders(User $user, Collection $courses, Collection $sessions, ?Subscription $subscription): array
    {
        $reminders = [];

        $session = $sessions->first(fn (LiveSession $session): bool => $session->endsAt()->isFuture());
        if ($session && $session->starts_at->lessThan(now()->addDay())) {
            $reminders[] = [
                'type' => 'live',
                'title' => $session->starts_at->isPast() ? 'Kelas live sedang berlangsung' : 'Kelas live sebentar lagi',
                'body' => "{$session->title}, pukul {$session->starts_at->format('H.i')} WIB",
                'url' => route('learn.show', $session->course, absolute: false),
            ];
        }

        $order = $user->orders()->where('status', OrderStatus::Pending)->where('expires_at', '>', now())->latest('id')->first();
        if ($order instanceof Order) {
            $reminders[] = [
                'type' => 'payment',
                'title' => 'Pembayaran belum selesai',
                'body' => $order->item_name,
                'url' => route('orders.show', $order, absolute: false),
            ];
        }

        if ($subscription && $subscription->ends_at->lessThan(now()->addDays(7))) {
            $reminders[] = [
                'type' => 'subscription',
                'title' => 'Langganan hampir habis',
                'body' => 'Berakhir '.$subscription->ends_at->translatedFormat('j F Y'),
                'url' => route('plans.index', absolute: false),
            ];
        }

        $almost = $courses->filter(fn (array $course): bool => ! $course['completed'] && ! $course['locked'] && $course['done_count'] > 0)
            ->sortBy(fn (array $course): int => $course['lessons_count'] - $course['done_count'])->first();
        if ($almost) {
            $left = $almost['lessons_count'] - $almost['done_count'];
            $reminders[] = [
                'type' => 'course',
                'title' => "Tinggal {$left} materi lagi",
                'body' => $almost['title'],
                'url' => route('learn.show', $almost['slug'], absolute: false),
            ];
        }

        return $reminders;
    }
}
