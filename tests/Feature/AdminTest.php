<?php

namespace Tests\Feature;

use App\Enums\LessonType;
use App\Models\Category;
use App\Models\Course;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_admin_route_requires_an_admin(): void
    {
        $routes = collect(Route::getRoutes()->getRoutes())->filter(fn ($route) => str_starts_with($route->uri(), 'admin'));

        $this->assertGreaterThan(20, $routes->count());
        $routes->each(fn ($route) => $this->assertContains('can:admin', $route->gatherMiddleware(), $route->uri()));

        $this->actingAs(User::factory()->create())->get('/admin')->assertForbidden();
        $this->actingAs(User::factory()->admin()->create())->get('/admin')->assertOk();
    }

    /** Firewall di banyak hosting menolak PUT, PATCH, dan DELETE dengan 403. */
    public function test_app_routes_only_use_get_and_post(): void
    {
        $blocked = collect(Route::getRoutes()->getRoutes())
            ->filter(fn ($route) => str_starts_with($route->getActionName(), 'App\\'))
            ->filter(fn ($route) => array_diff($route->methods(), ['GET', 'HEAD', 'POST']) !== [])
            ->map(fn ($route) => $route->uri());

        $this->assertSame([], $blocked->values()->all());
    }

    public function test_admin_builds_and_publishes_a_course(): void
    {
        Storage::fake('public');
        $this->actingAs(User::factory()->admin()->create());

        $this->post('/admin/kursus', ['title' => 'Belajar Memasak'])->assertRedirect('/admin/kursus/belajar-memasak/edit');
        $course = Course::query()->sole();
        $form = ['title' => 'Belajar Memasak', 'slug' => 'belajar-memasak', 'level' => 'dasar', 'price' => 50000, 'in_subscription' => true, 'published' => true];

        $this->post('/admin/kursus/belajar-memasak', $form)->assertSessionHasErrors('published');

        $this->post('/admin/kursus/belajar-memasak/bab', ['title' => 'Bab 1']);
        $this->post("/admin/bab/{$course->sections()->sole()->id}/materi", ['title' => 'Kuis', 'type' => 'quiz']);
        $lesson = $course->lessons()->sole();
        $question = ['question' => 'A?', 'options' => ['x', 'y'], 'correct_option' => 1];

        $this->post("/admin/materi/{$lesson->id}", ['title' => 'Kuis', 'is_preview' => true, 'passing_score' => 80, 'questions' => [[...$question, 'correct_option' => 2]]])
            ->assertSessionHasErrors('questions.0.correct_option');
        $this->post("/admin/materi/{$lesson->id}", ['title' => 'Kuis', 'is_preview' => true, 'passing_score' => 80, 'questions' => [$question]])->assertSessionHasNoErrors();
        $this->assertSame(1, $lesson->questions()->count());
        $this->assertFalse($lesson->refresh()->is_preview);

        $this->post('/admin/kursus/belajar-memasak', [...$form, 'thumbnail' => UploadedFile::fake()->image('a.jpg')])->assertSessionHasNoErrors();
        $this->assertNotNull($course->refresh()->published_at);
        Storage::disk('public')->assertExists($course->thumbnail_path);
    }

    public function test_lessons_can_be_reordered(): void
    {
        $course = Course::factory()->create();
        $section = $course->sections()->create(['title' => 'Bab']);
        foreach (['A', 'B', 'C'] as $title) {
            $section->lessons()->create(['title' => $title, 'type' => LessonType::Text]);
        }
        $this->actingAs(User::factory()->admin()->create());

        $this->post('/admin/materi/'.$section->lessons()->where('title', 'C')->value('id').'/pindah', ['direction' => 'up']);

        $this->assertSame(['A', 'C', 'B'], $course->lessons()->pluck('lessons.title')->all());
    }

    public function test_admin_deletes_content(): void
    {
        $course = Course::factory()->create();
        $section = $course->sections()->create(['title' => 'Bab']);
        $lesson = $section->lessons()->create(['title' => 'A', 'type' => LessonType::Text]);
        $live = $course->liveSessions()->create(['title' => 'Live', 'starts_at' => now()->addDay(), 'duration_minutes' => 60]);
        $category = Category::query()->create(['name' => 'Masak', 'slug' => 'masak']);
        $plan = Plan::query()->create(['name' => 'Bulanan', 'price' => 50000, 'duration_months' => 1, 'is_active' => true]);
        $this->actingAs(User::factory()->admin()->create());

        foreach ([
            "materi/{$lesson->id}" => $lesson,
            "bab/{$section->id}" => $section,
            "live/{$live->id}" => $live,
            "kategori/{$category->id}" => $category,
            "paket/{$plan->id}" => $plan,
            "kursus/{$course->slug}" => $course,
        ] as $path => $model) {
            $this->post("/admin/{$path}/hapus")->assertRedirect();
            $this->assertModelMissing($model);
        }
    }

    public function test_courses_with_students_cannot_be_deleted(): void
    {
        $course = Course::factory()->free()->create();
        $this->actingAs(User::factory()->admin()->create())->post("/kursus/{$course->slug}/daftar");

        $this->post("/admin/kursus/{$course->slug}/hapus");

        $this->assertModelExists($course);
    }
}
