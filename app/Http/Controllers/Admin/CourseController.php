<?php

namespace App\Http\Controllers\Admin;

use App\Enums\CourseLevel;
use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Course;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CourseController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/courses/index', [
            'courses' => Course::query()->withCount(['lessons', 'enrollments'])->latest('id')->paginate(20)
                ->through(fn (Course $course): array => [
                    ...$course->only(['title', 'slug', 'price', 'lessons_count', 'enrollments_count']),
                    'published' => $course->published_at !== null,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate(['title' => ['required', 'string', 'max:150']]);

        $course = Course::query()->create([
            'title' => $data['title'],
            'slug' => $this->uniqueSlug($data['title']),
            'level' => CourseLevel::Dasar,
        ]);

        return to_route('admin.courses.edit', $course);
    }

    public function edit(Course $course): Response
    {
        $course->load(['sections.lessons', 'liveSessions']);

        return Inertia::render('admin/courses/edit', [
            'course' => [
                ...$course->only(['id', 'title', 'slug', 'summary', 'description', 'instructor_name', 'category_id', 'price', 'in_subscription']),
                'level' => $course->level->value,
                'published' => $course->published_at !== null,
                'thumbnail' => $course->thumbnailUrl(),
                'sections' => $course->sections->map(fn ($section): array => [
                    ...$section->only(['id', 'title']),
                    'lessons' => $section->lessons->map->only(['id', 'title', 'type', 'is_preview']),
                ]),
                'live_sessions' => $course->liveSessions->map(fn ($session): array => [
                    ...$session->only(['id', 'title', 'description', 'duration_minutes', 'meeting_url', 'recording_video_id']),
                    'starts_at' => $session->starts_at->format('Y-m-d\TH:i'),
                ]),
            ],
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, Course $course): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'slug' => ['required', 'string', 'max:160', 'alpha_dash:ascii', 'lowercase', Rule::unique('courses')->ignore($course)],
            'summary' => ['nullable', 'string', 'max:300'],
            'description' => ['nullable', 'string', 'max:20000'],
            'instructor_name' => ['nullable', 'string', 'max:100'],
            'category_id' => ['nullable', Rule::exists('categories', 'id')],
            'level' => ['required', Rule::enum(CourseLevel::class)],
            'price' => ['required', 'integer', 'min:0', 'max:'.config('lms.max_price')],
            'in_subscription' => ['required', 'boolean'],
            'published' => ['required', 'boolean'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($data['published'] && ! $course->lessons()->exists()) {
            return back()->withErrors(['published' => 'Tambahkan minimal satu materi sebelum menerbitkan kursus.']);
        }

        if ($request->hasFile('thumbnail')) {
            if ($course->thumbnail_path) {
                Storage::disk('public')->delete($course->thumbnail_path);
            }
            $data['thumbnail_path'] = $request->file('thumbnail')->store('kursus', 'public');
        }

        $data['published_at'] = $data['published'] ? ($course->published_at ?? now()) : null;
        unset($data['published'], $data['thumbnail']);
        $course->update($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kursus disimpan.']);

        return to_route('admin.courses.edit', $course);
    }

    public function destroy(Course $course): RedirectResponse
    {
        $hasHistory = $course->enrollments()->exists()
            || Order::query()->whereMorphedTo('purchasable', $course)->exists();

        if ($hasHistory) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Kursus yang sudah punya siswa atau pesanan tidak bisa dihapus. Batalkan penerbitannya saja.']);

            return back();
        }

        if ($course->thumbnail_path) {
            Storage::disk('public')->delete($course->thumbnail_path);
        }
        $course->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kursus dihapus.']);

        return to_route('admin.courses.index');
    }

    private function uniqueSlug(string $title): string
    {
        $slug = Str::slug($title) ?: 'kursus';

        return Course::query()->where('slug', $slug)->exists() ? $slug.'-'.Str::lower(Str::random(5)) : $slug;
    }
}
