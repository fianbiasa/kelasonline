<?php

namespace App\Http\Controllers;

use App\Actions\CompleteLesson;
use App\Actions\GradeQuiz;
use App\Enums\LessonType;
use App\Http\Presenters\CoursePresenter;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\LiveSession;
use App\Models\QuizAttempt;
use App\Models\QuizQuestion;
use App\Models\User;
use App\Services\BunnyStream;
use App\Support\Markdown;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LearnController extends Controller
{
    public function __construct(private readonly BunnyStream $bunny) {}

    public function show(Request $request, Course $course, ?Lesson $lesson = null): Response|RedirectResponse
    {
        $user = $request->user();

        if (! $user->canLearn($course)) {
            Inertia::flash('toast', ['type' => 'info', 'message' => 'Kamu belum punya akses ke kursus ini.']);

            return to_route('courses.show', $course);
        }

        $course->load(['sections.lessons', 'liveSessions']);
        $lessons = $course->sections->flatMap->lessons->values();
        $doneIds = $user->completions()->whereIn('lesson_id', $lessons->pluck('id'))->pluck('lesson_id');
        $enrollment = $course->enrollments()->whereBelongsTo($user)->first();

        $lesson ??= $lessons->firstWhere('id', $enrollment?->last_lesson_id)
            ?? $lessons->first(fn (Lesson $item): bool => ! $doneIds->contains($item->id))
            ?? $lessons->first();

        if ($lesson && $enrollment && $enrollment->last_lesson_id !== $lesson->id) {
            $enrollment->update(['last_lesson_id' => $lesson->id]);
        }

        $index = $lesson ? $lessons->search(fn (Lesson $item): bool => $item->id === $lesson->id) : false;

        return Inertia::render('learn', [
            'course' => [
                ...$course->only(['title', 'slug']),
                'sections' => $course->sections->map(fn ($section): array => [
                    'id' => $section->id,
                    'title' => $section->title,
                    'lessons' => $section->lessons->map(fn (Lesson $item): array => [
                        ...$item->only(['id', 'title', 'type', 'duration_minutes']),
                        'done' => $doneIds->contains($item->id),
                    ]),
                ]),
                'live_sessions' => $course->liveSessions->map(fn (LiveSession $session): array => [
                    ...CoursePresenter::live($session),
                    'meeting_url' => $session->endsAt()->isFuture() ? $session->meeting_url : null,
                    'recording_url' => $this->bunny->embedUrl($session->recording_video_id),
                ]),
                'done_count' => $doneIds->count(),
                'lessons_count' => $lessons->count(),
            ],
            'lesson' => $lesson ? [
                ...$lesson->only(['id', 'title', 'type', 'duration_minutes']),
                'embed_url' => $this->bunny->embedUrl($lesson->bunny_video_id),
                'content_html' => Markdown::toHtml($lesson->content),
                'done' => $doneIds->contains($lesson->id),
                'quiz' => $lesson->type === LessonType::Quiz ? $this->quiz($user, $lesson) : null,
                'previous_id' => $index ? $lessons[$index - 1]->id : null,
                'next_id' => $index !== false ? $lessons->get($index + 1)?->id : null,
            ] : null,
            'certificate' => $user->certificates()->whereBelongsTo($course)->value('code'),
        ]);
    }

    public function complete(Request $request, Course $course, Lesson $lesson, CompleteLesson $complete): RedirectResponse
    {
        abort_unless($request->user()->canLearn($course), 403);
        abort_if($lesson->type === LessonType::Quiz, 422, 'Kuis selesai dengan mencapai nilai lulus.');

        $certificate = $complete->handle($request->user(), $course, $lesson);

        if ($certificate) {
            $this->celebrate();

            return back();
        }

        $next = $course->lessons()->pluck('lessons.id')->after($lesson->id);

        return $next ? to_route('learn.show', [$course, $next]) : back();
    }

    public function submitQuiz(Request $request, Course $course, Lesson $lesson, GradeQuiz $grade, CompleteLesson $complete): RedirectResponse
    {
        abort_unless($request->user()->canLearn($course), 403);
        abort_unless($lesson->type === LessonType::Quiz, 404);

        $answers = $request->validate([
            'answers' => ['required', 'array'],
            'answers.*' => ['nullable', 'integer', 'min:0', 'max:9'],
        ])['answers'];

        $attempt = $grade->handle($request->user(), $lesson, $answers);

        if ($attempt->passed && $complete->handle($request->user(), $course, $lesson)) {
            $this->celebrate();
        }

        return back();
    }

    /**
     * Kunci jawaban dan pembahasan baru dikirim ke browser setelah siswa lulus.
     *
     * @return array<string, mixed>
     */
    private function quiz(User $user, Lesson $lesson): array
    {
        $attempts = $lesson->attempts()->where('user_id', $user->id)->latest('id')->get();
        $attempt = $attempts->first(fn (QuizAttempt $item): bool => $item->passed) ?? $attempts->first();
        $lesson->loadMissing('questions');

        return [
            'passing_score' => $lesson->passing_score,
            'questions' => $lesson->questions->map(fn (QuizQuestion $question): array => [
                ...$question->only(['id', 'question', 'options']),
                'is_correct' => $attempt ? ($attempt->answers[$question->id] ?? null) === $question->correct_option : null,
                'given' => $attempt?->answers[$question->id] ?? null,
                'explanation' => $attempt?->passed ? $question->explanation : null,
                'correct_option' => $attempt?->passed ? $question->correct_option : null,
            ]),
            'attempt' => $attempt?->only(['id', 'score', 'passed']),
        ];
    }

    private function celebrate(): void
    {
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Selamat, kursusnya tamat. Sertifikatmu sudah terbit.']);
    }
}
