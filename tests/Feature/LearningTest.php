<?php

namespace Tests\Feature;

use App\Enums\EnrollmentSource;
use App\Enums\LessonType;
use App\Enums\OrderStatus;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Order;
use App\Models\Plan;
use App\Models\User;
use App\Notifications\CertificateIssued;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class LearningTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        $this->user = User::factory()->create();
    }

    /** @return array{Course, Lesson, Lesson} */
    private function courseWithQuiz(bool $free = true): array
    {
        $course = Course::factory()->create($free ? ['price' => 0] : []);
        $section = $course->sections()->create(['title' => 'Bab 1']);
        $text = $section->lessons()->create(['title' => 'Teks', 'type' => LessonType::Text, 'content' => '**tebal** <script>alert(1)</script>', 'position' => 0]);
        $quiz = $section->lessons()->create(['title' => 'Kuis', 'type' => LessonType::Quiz, 'passing_score' => 70, 'position' => 1]);
        $quiz->questions()->createMany([
            ['question' => 'A?', 'options' => ['x', 'y'], 'correct_option' => 1, 'explanation' => 'Karena y', 'position' => 0],
            ['question' => 'B?', 'options' => ['x', 'y'], 'correct_option' => 0, 'position' => 1],
        ]);

        return [$course, $text, $quiz];
    }

    private function subscribe(string $endsAt): void
    {
        $plan = Plan::query()->create(['name' => 'Bulanan', 'price' => 1000, 'duration_months' => 1]);
        $order = Order::query()->create(['code' => Order::newCode(), 'user_id' => $this->user->id, 'purchasable_type' => 'plan', 'purchasable_id' => $plan->id, 'item_name' => 'x', 'amount' => 1000, 'status' => OrderStatus::Paid]);
        $this->user->subscriptions()->create(['plan_id' => $plan->id, 'order_id' => $order->id, 'starts_at' => now()->subMonth(), 'ends_at' => $endsAt]);
    }

    public function test_guests_are_sent_to_login_and_drafts_are_hidden(): void
    {
        [$course] = $this->courseWithQuiz();

        $this->get("/belajar/{$course->slug}")->assertRedirect('/login');
        $this->get('/kursus/'.Course::factory()->draft()->create()->slug)->assertNotFound();
    }

    public function test_paid_course_cannot_be_opened_or_enrolled_without_paying(): void
    {
        [$course, $lesson] = $this->courseWithQuiz(free: false);
        $this->actingAs($this->user);

        $this->get("/belajar/{$course->slug}/{$lesson->id}")->assertRedirect("/kursus/{$course->slug}");
        $this->post("/kursus/{$course->slug}/daftar")->assertRedirect("/kursus/{$course->slug}");
        $this->post("/belajar/{$course->slug}/{$lesson->id}/selesai")->assertForbidden();
        $this->assertDatabaseEmpty('enrollments');
    }

    public function test_course_resumes_at_a_quiz_without_naming_the_lesson(): void
    {
        [$course, $text] = $this->courseWithQuiz();
        $course->enrollments()->create(['user_id' => $this->user->id, 'source' => EnrollmentSource::Free]);
        $this->user->completions()->create(['lesson_id' => $text->id]);

        $this->actingAs($this->user)->get("/belajar/{$course->slug}")->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('lesson.title', 'Kuis')->has('lesson.quiz.questions', 2));
    }

    public function test_lessons_of_another_course_are_not_reachable(): void
    {
        [$free] = $this->courseWithQuiz();
        [, $paidLesson] = $this->courseWithQuiz(free: false);
        $this->actingAs($this->user)->post("/kursus/{$free->slug}/daftar");

        $this->get("/belajar/{$free->slug}/{$paidLesson->id}")->assertNotFound();
    }

    public function test_finishing_a_course_issues_one_certificate(): void
    {
        [$course, $text, $quiz] = $this->courseWithQuiz();
        [$a, $b] = $quiz->questions->modelKeys();
        $this->actingAs($this->user)->post("/kursus/{$course->slug}/daftar")->assertRedirect("/belajar/{$course->slug}");

        $this->get("/belajar/{$course->slug}/{$text->id}")->assertInertia(fn ($page) => $page
            ->component('learn')->where('lesson.content_html', "<p><strong>tebal</strong> alert(1)</p>\n"));
        $this->post("/belajar/{$course->slug}/{$text->id}/selesai")->assertRedirect("/belajar/{$course->slug}/{$quiz->id}");
        $this->post("/belajar/{$course->slug}/{$quiz->id}/selesai")->assertStatus(422);

        // Kunci jawaban tidak boleh terkirim sebelum lulus.
        $this->post("/belajar/{$course->slug}/{$quiz->id}/kuis", ['answers' => [$a => 1, $b => 1]]);
        $this->get("/belajar/{$course->slug}/{$quiz->id}")->assertInertia(fn ($page) => $page
            ->where('lesson.quiz.attempt.score', 50)->where('lesson.quiz.attempt.passed', false)
            ->where('lesson.quiz.questions.0.is_correct', true)->where('lesson.quiz.questions.1.is_correct', false)
            ->where('lesson.quiz.questions.1.correct_option', null)->where('lesson.quiz.questions.0.explanation', null));
        $this->assertDatabaseEmpty('certificates');

        $this->post("/belajar/{$course->slug}/{$quiz->id}/kuis", ['answers' => [$a => 1, $b => 0]]);
        $this->post("/belajar/{$course->slug}/{$quiz->id}/kuis", ['answers' => [$a => 1, $b => 0]]);

        $certificate = Certificate::query()->sole();
        $this->assertSame($this->user->name, $certificate->recipient_name);
        Notification::assertSentToTimes($this->user, CertificateIssued::class, 1);

        $this->get("/sertifikat/{$certificate->code}/unduh")->assertOk()->assertHeader('Content-Type', 'application/pdf');
        $this->actingAs(User::factory()->create())->get("/sertifikat/{$certificate->code}/unduh")->assertNotFound();
        $this->get("/sertifikat/{$certificate->code}")->assertOk();
    }

    public function test_subscription_access_stops_when_it_ends(): void
    {
        [$course] = $this->courseWithQuiz(free: false);
        $this->subscribe(now()->addDay()->toDateTimeString());
        $this->actingAs($this->user)->post("/kursus/{$course->slug}/daftar")->assertRedirect("/belajar/{$course->slug}");
        $this->assertSame(EnrollmentSource::Subscription, $this->user->enrollments()->sole()->source);
        $this->get("/belajar/{$course->slug}")->assertOk();

        $this->travel(2)->days();
        $this->get("/belajar/{$course->slug}")->assertRedirect("/kursus/{$course->slug}");
        $this->get('/belajar')->assertInertia(fn ($page) => $page->where('courses.0.locked', true));
    }

    public function test_video_links_are_signed(): void
    {
        config(['services.bunny.library_id' => '99', 'services.bunny.token_key' => 'kunci']);
        [$course, $lesson] = $this->courseWithQuiz();
        $lesson->update(['bunny_video_id' => '8f1c2c1e-6c0b-4c55-9d0a-2f7d0a3b9e11']);
        $this->freezeTime();
        $expires = time() + 4 * 3600;

        $this->actingAs($this->user)->post("/kursus/{$course->slug}/daftar");
        $this->get("/belajar/{$course->slug}/{$lesson->id}")->assertInertia(function ($page) use ($expires): void {
            $url = $page->toArray()['props']['lesson']['embed_url'];
            parse_str((string) parse_url($url, PHP_URL_QUERY), $query);
            $this->assertStringStartsWith('https://player.mediadelivery.net/embed/99/8f1c2c1e', $url);
            $this->assertEqualsWithDelta($expires, (int) $query['expires'], 2);
            $this->assertSame(hash('sha256', 'kunci8f1c2c1e-6c0b-4c55-9d0a-2f7d0a3b9e11'.$query['expires']), $query['token']);
        });
    }
}
