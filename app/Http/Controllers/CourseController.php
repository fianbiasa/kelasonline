<?php

namespace App\Http\Controllers;

use App\Enums\CourseLevel;
use App\Http\Presenters\CoursePresenter;
use App\Models\Category;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use App\Services\BunnyStream;
use App\Support\Markdown;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim($request->string('q')->toString()),
            'kategori' => $request->string('kategori')->toString(),
            'level' => CourseLevel::tryFrom($request->string('level')->toString())->value ?? '',
        ];

        $courses = Course::query()->published()->with('category')->withCount('lessons')
            ->when($filters['q'], fn ($query, $q) => $query->whereAny(['title', 'summary'], 'like', "%{$q}%"))
            ->when($filters['kategori'], fn ($query, $slug) => $query->whereRelation('category', 'slug', $slug))
            ->when($filters['level'], fn ($query, $level) => $query->where('level', $level))
            ->latest('published_at')
            ->paginate(12)
            ->withQueryString()
            ->through(CoursePresenter::card(...));

        return Inertia::render('courses/index', [
            'courses' => $courses,
            'filters' => $filters,
            'categories' => Category::query()->whereHas('courses', fn ($query) => $query->published())->orderBy('name')->get(['name', 'slug']),
        ]);
    }

    public function show(Request $request, Course $course, BunnyStream $bunny): Response
    {
        $user = $request->user();
        abort_unless($course->published_at || $user?->is_admin, 404);

        $course->load(['category', 'sections.lessons', 'liveSessions'])->loadCount('lessons');
        $preview = $course->sections->flatMap->lessons
            ->first(fn (Lesson $lesson): bool => $lesson->is_preview && $lesson->id === $request->integer('pratinjau'));

        return Inertia::render('courses/show', [
            'course' => [
                ...CoursePresenter::card($course),
                'description_html' => Markdown::toHtml($course->description),
                'instructor_name' => $course->instructor_name,
                'is_draft' => $course->published_at === null,
                'sections' => $course->sections->map(fn ($section): array => [
                    'id' => $section->id,
                    'title' => $section->title,
                    'lessons' => $section->lessons->map->only(['id', 'title', 'type', 'duration_minutes', 'is_preview']),
                ]),
                'live_sessions' => $course->liveSessions->filter(fn ($session) => $session->endsAt()->isFuture())
                    ->map(CoursePresenter::live(...))->values(),
            ],
            'action' => $this->nextStep($user, $course),
            'preview' => $preview ? [
                'title' => $preview->title,
                'embed_url' => $bunny->embedUrl($preview->bunny_video_id),
                'content_html' => Markdown::toHtml($preview->content),
            ] : null,
        ]);
    }

    /**
     * Tombol utama di halaman kursus.
     *
     * @return 'learn'|'enroll'|'buy'
     */
    private function nextStep(?User $user, Course $course): string
    {
        return match (true) {
            $user && $user->enrollments()->whereBelongsTo($course)->exists() && $user->canLearn($course) => 'learn',
            $course->isFree() => 'enroll',
            $course->in_subscription && $user?->activeSubscription() !== null => 'enroll',
            default => 'buy',
        };
    }
}
