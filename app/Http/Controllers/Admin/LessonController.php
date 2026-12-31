<?php

namespace App\Http\Controllers\Admin;

use App\Enums\LessonType;
use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\Section;
use App\Rules\BunnyVideo;
use App\Support\Reorder;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LessonController extends Controller
{
    public function store(Request $request, Section $section): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'type' => ['required', Rule::enum(LessonType::class)],
        ]);

        $lesson = $section->lessons()->create([...$data, 'position' => (int) $section->lessons()->max('position') + 1]);

        return to_route('admin.lessons.edit', $lesson);
    }

    public function edit(Lesson $lesson): Response
    {
        return Inertia::render('admin/lessons/edit', [
            'lesson' => [
                ...$lesson->only(['id', 'title', 'content', 'bunny_video_id', 'duration_minutes', 'is_preview', 'passing_score']),
                'type' => $lesson->type->value,
                'questions' => $lesson->questions->map->only(['id', 'question', 'options', 'correct_option', 'explanation']),
            ],
            'course' => $lesson->section->course->only(['title', 'slug']),
        ]);
    }

    public function update(Request $request, Lesson $lesson): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'content' => ['nullable', 'string', 'max:100000'],
            'bunny_video_id' => ['nullable', 'string', new BunnyVideo],
            'duration_minutes' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'is_preview' => ['required', 'boolean'],
            'passing_score' => ['required', 'integer', 'min:1', 'max:100'],
            'questions' => ['array', 'max:100'],
            'questions.*.id' => ['nullable', 'integer'],
            'questions.*.question' => ['required', 'string', 'max:2000'],
            'questions.*.options' => ['required', 'array', 'min:2', 'max:6'],
            'questions.*.options.*' => ['required', 'string', 'max:500'],
            'questions.*.correct_option' => ['required', 'integer', 'min:0', function (string $attribute, mixed $value, Closure $fail) use ($request): void {
                $options = $request->input(str_replace('.correct_option', '.options', $attribute));
                if (! is_array($options) || $value >= count($options)) {
                    $fail('Pilih jawaban yang benar.');
                }
            }],
            'questions.*.explanation' => ['nullable', 'string', 'max:2000'],
        ]);

        $data['bunny_video_id'] = BunnyVideo::extractId($data['bunny_video_id'] ?? null);
        // Soal kuis tidak boleh terbuka untuk umum.
        $data['is_preview'] = $data['is_preview'] && $lesson->type !== LessonType::Quiz;
        $questions = $data['questions'] ?? [];
        unset($data['questions']);

        DB::transaction(function () use ($lesson, $data, $questions): void {
            $lesson->update($data);

            if ($lesson->type !== LessonType::Quiz) {
                return;
            }

            // Soal lama diperbarui, bukan dibuat ulang, supaya hasil kuis siswa tetap cocok.
            $existing = $lesson->questions()->get()->keyBy('id');
            $lesson->questions()->whereNotIn('id', array_filter(array_column($questions, 'id')))->delete();

            foreach (array_values($questions) as $position => $question) {
                $attributes = [
                    'question' => $question['question'],
                    'options' => array_values($question['options']),
                    'correct_option' => $question['correct_option'],
                    'explanation' => $question['explanation'] ?? null,
                    'position' => $position,
                ];
                $current = $existing->get($question['id'] ?? 0);

                $current ? $current->update($attributes) : $lesson->questions()->create($attributes);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Materi disimpan.']);

        return back();
    }

    public function move(Request $request, Lesson $lesson): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];
        Reorder::move($lesson->section->lessons, $lesson, $direction);

        return back();
    }

    public function destroy(Lesson $lesson): RedirectResponse
    {
        $course = $lesson->section->course;
        $lesson->delete();

        return to_route('admin.courses.edit', $course);
    }
}
