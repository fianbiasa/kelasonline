<?php

namespace Tests\Feature;

use App\Enums\EnrollmentSource;
use App\Enums\LessonType;
use App\Enums\OrderStatus;
use App\Models\Course;
use App\Models\Order;
use App\Models\User;
use App\Notifications\PaymentReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_empty_dashboards_open(): void
    {
        $this->actingAs(User::factory()->create())->get('/belajar')->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('stats.quiz.value', null)->has('activity', 8)->where('reminders', []));
        $this->get('/kursus-saya')->assertOk();
        $this->actingAs(User::factory()->admin()->create())->get('/admin')->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page->where('stats.revenue.value', 0)->has('monthlyRevenue', 6));
    }

    public function test_student_dashboard_counts_only_their_own_progress(): void
    {
        $this->travelTo('2027-03-10 09:00:00');
        [$student, $other] = User::factory()->count(2)->create();
        $course = Course::factory()->create();
        $section = $course->sections()->create(['title' => 'Bab']);
        $video = $section->lessons()->create(['title' => 'A', 'type' => LessonType::Text]);
        $quiz = $section->lessons()->create(['title' => 'B', 'type' => LessonType::Quiz]);
        foreach ([$student, $other] as $user) {
            $course->enrollments()->create(['user_id' => $user->id, 'source' => EnrollmentSource::Purchase]);
        }
        $student->completions()->create(['lesson_id' => $video->id]);
        $other->completions()->create(['lesson_id' => $quiz->id]);
        foreach ([[$student, 40], [$student, 90], [$other, 10]] as [$user, $score]) {
            $quiz->attempts()->create(['user_id' => $user->id, 'answers' => [], 'score' => $score, 'passed' => $score > 70]);
        }
        $course->liveSessions()->create(['title' => 'Tanya jawab', 'starts_at' => now()->addHours(3)]);
        Course::factory()->create()->liveSessions()->create(['title' => 'Bukan kelasku', 'starts_at' => now()->addHours(2)]);

        $this->actingAs($student)->get('/belajar')->assertInertia(fn (AssertableInertia $page) => $page
            ->where('stats.lessons.value', 1)->where('stats.lessons.total', 2)
            ->where('stats.quiz.value', 90)
            ->where('activity.7.value', 1)
            ->has('sessions', 1)->where('sessions.0.title', 'Tanya jawab')
            ->has('reminders', 2)->where('reminders.0.type', 'live')->where('reminders.1.title', 'Tinggal 1 materi lagi'));
    }

    public function test_admin_dashboard_sums_paid_orders_by_month(): void
    {
        $this->travelTo('2027-03-31 12:00:00');
        $user = User::factory()->create();
        $course = Course::factory()->create();
        $orders = [[OrderStatus::Paid, 100_123, now()], [OrderStatus::Paid, null, now()->subMonthNoOverflow()->startOfMonth()], [OrderStatus::Pending, 100_456, null]];
        foreach ($orders as $i => [$status, $total, $paidAt]) {
            Order::query()->create([
                'code' => "KO-{$i}", 'user_id' => $user->id, 'purchasable_type' => $course->getMorphClass(), 'purchasable_id' => $course->id,
                'item_name' => $course->title, 'amount' => 100_000, 'total' => $total, 'status' => $status, 'paid_at' => $paidAt, 'expires_at' => now()->addHour(),
            ]);
        }

        $this->actingAs(User::factory()->admin()->create())->get('/admin')->assertInertia(fn (AssertableInertia $page) => $page
            ->where('stats.revenue.value', 100_123)
            ->where('monthlyRevenue.5.value', 100_123)
            ->where('monthlyRevenue.4.value', 100_000)
            ->where('orderStatus', ['paid' => 2, 'pending' => 1, 'expired' => 0])
            ->where('pendingOrders', 1));
    }

    public function test_notifications_can_be_opened_only_by_their_owner(): void
    {
        [$student, $other] = User::factory()->count(2)->create();
        $course = Course::factory()->create();
        $order = Order::query()->create([
            'code' => 'KO-1', 'user_id' => $student->id, 'purchasable_type' => $course->getMorphClass(), 'purchasable_id' => $course->id,
            'item_name' => $course->title, 'amount' => 100_000, 'total' => 100_123, 'status' => OrderStatus::Paid,
        ]);
        $student->notifyNow(new PaymentReceived($order), ['database']);
        $id = $student->notifications()->sole()->id;

        $this->actingAs($other)->post("/notifikasi/{$id}")->assertNotFound();
        $this->actingAs($student)->get('/belajar')->assertInertia(fn (AssertableInertia $page) => $page
            ->where('notifications.unread', 1)->where('notifications.items.0.title', 'Pembayaran diterima'));
        $this->post("/notifikasi/{$id}")->assertRedirect('/pesanan/KO-1');
        $this->assertSame(0, $student->unreadNotifications()->count());

        $student->notifyNow(new PaymentReceived($order), ['database']);
        $this->post('/notifikasi/dibaca')->assertRedirect();
        $this->assertSame(0, $student->unreadNotifications()->count());
    }
}
